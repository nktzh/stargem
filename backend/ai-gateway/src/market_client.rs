use std::time::Duration;

use serde::{Deserialize, Serialize};
use serde_json::json;
use stargem_common::service_key::HEADER;
use uuid::Uuid;

use crate::registry::ModelConfig;

#[derive(Clone)]
pub struct MarketClient {
    http: reqwest::Client,
    base: String,
    key: String,
}

#[derive(Debug, Deserialize)]
pub struct Balance {
    pub tokens: i64,
    pub is_free: bool,
}

#[derive(Debug, Deserialize, Serialize, Clone, Default)]
pub struct Charge {
    pub charged: i64,
    pub balance: i64,
}

impl MarketClient {
    pub fn new(base: &str, key: &str) -> Self {
        Self {
            http: reqwest::Client::builder().timeout(Duration::from_secs(10)).build().expect("http-клиент"),
            base: base.trim_end_matches('/').to_owned(),
            key: key.to_owned(),
        }
    }

    pub async fn register(&self, m: &ModelConfig) -> Result<(), String> {
        let body = json!({
            "name": m.name,
            "lab_id": m.lab_id,
            "lab_name": m.lab_name,
            "purpose": m.purpose,
            "context_label": m.context_label(),
            "context_tokens": m.context_tokens,
            "price_rub_per_million": m.price_rub_per_million,
            "is_free": m.free,
        });
        let res = self
            .http
            .put(format!("{}/internal/v1/models/{}", self.base, m.id))
            .header(HEADER, &self.key)
            .json(&body)
            .send()
            .await
            .map_err(|e| e.to_string())?;
        if res.status().is_success() { Ok(()) } else { Err(format!("market ответил {}", res.status())) }
    }

    pub async fn balance(&self, user: Uuid, model_id: &str) -> Result<Balance, String> {
        let res = self
            .http
            .get(format!("{}/internal/v1/balances/{user}/{model_id}", self.base))
            .header(HEADER, &self.key)
            .send()
            .await
            .map_err(|e| e.to_string())?;
        if !res.status().is_success() {
            return Err(format!("market ответил {}", res.status()));
        }
        res.json().await.map_err(|e| e.to_string())
    }

    pub async fn charge(
        &self,
        user: Uuid,
        model: &ModelConfig,
        tokens: i64,
        request_id: Uuid,
    ) -> Result<Charge, String> {
        let body = json!({
            "user_id": user,
            "model_id": model.id,
            "tokens": tokens,
            "external_id": format!("ai:{request_id}"),
            "title": format!("Работа агента · {}", model.name),
        });
        let mut last = String::new();
        for attempt in 0..3 {
            if attempt > 0 {
                tokio::time::sleep(Duration::from_millis(300 * attempt)).await;
            }
            match self
                .http
                .post(format!("{}/internal/v1/usage", self.base))
                .header(HEADER, &self.key)
                .json(&body)
                .send()
                .await
            {
                Ok(r) if r.status().is_success() => return r.json().await.map_err(|e| e.to_string()),
                Ok(r) => last = format!("market ответил {}", r.status()),
                Err(e) => last = e.to_string(),
            }
        }
        Err(last)
    }
}

pub fn spawn_registration(client: MarketClient, models: Vec<ModelConfig>) {
    tokio::spawn(async move {
        let mut delay = Duration::from_secs(1);
        loop {
            let mut failed = 0;
            for m in &models {
                if let Err(e) = client.register(m).await {
                    failed += 1;
                    tracing::warn!(model = %m.id, error = %e, "модель не зарегистрирована в маркете, повторим");
                }
            }
            if failed == 0 {
                tracing::info!(count = models.len(), "модели зарегистрированы в маркете");
                return;
            }
            tokio::time::sleep(delay).await;
            delay = (delay * 2).min(Duration::from_secs(30));
        }
    });
}
