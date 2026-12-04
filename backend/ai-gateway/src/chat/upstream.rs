use std::time::Duration;

use axum::http::header;

use crate::chat::prepare::Prepared;
use crate::state::AppState;

const CONNECT_TIMEOUT: Duration = Duration::from_secs(15);
const READ_TIMEOUT: Duration = Duration::from_secs(180);
const RETRY_DELAYS_MS: [u64; 2] = [1_000, 3_000];

pub fn upstream_client() -> reqwest::Client {
    reqwest::Client::builder().connect_timeout(CONNECT_TIMEOUT).read_timeout(READ_TIMEOUT).build().expect("http-клиент")
}

pub fn is_transient(status: u16) -> bool {
    matches!(status, 429 | 502 | 503 | 504 | 529)
}

fn should_retry(result: &reqwest::Result<reqwest::Response>) -> bool {
    match result {
        Ok(r) => is_transient(r.status().as_u16()),
        Err(e) => e.is_connect() || e.is_timeout(),
    }
}

pub async fn send_with_retry(state: &AppState, prepared: &Prepared) -> reqwest::Result<reqwest::Response> {
    let accept = if prepared.stream { "text/event-stream" } else { "application/json" };
    let mut attempt = 0;
    loop {
        let result = state
            .http
            .post(&prepared.url)
            .bearer_auth(&prepared.api_key)
            .header(header::ACCEPT, accept)
            .json(&prepared.body)
            .send()
            .await;
        let Some(delay) = RETRY_DELAYS_MS.get(attempt).filter(|_| should_retry(&result)) else {
            return result;
        };
        tracing::warn!(
            model = %prepared.model.id,
            attempt = attempt + 1,
            status = ?result.as_ref().map(|r| r.status()).ok(),
            "временный отказ провайдера, повторяем"
        );
        tokio::time::sleep(Duration::from_millis(*delay)).await;
        attempt += 1;
    }
}
