use chrono::{DateTime, Utc};
use serde::Serialize;
use uuid::Uuid;

use crate::entities::request_log;

#[derive(Serialize)]
pub struct ModelView {
    pub id: String,
    pub name: String,
    pub provider: String,
    pub lab: String,
    pub purpose: String,
    pub context_tokens: i64,
    pub context_label: String,
    pub price_rub_per_million: i64,
    pub free: bool,
    pub tools: bool,
    pub available: bool,
}

#[derive(Serialize)]
pub struct UsageView {
    pub id: Uuid,
    pub model_id: String,
    pub total_tokens: i64,
    pub charged_tokens: i64,
    pub estimated: bool,
    pub status: String,
    pub duration_ms: i64,
    pub created_at: DateTime<Utc>,
}

impl From<request_log::Model> for UsageView {
    fn from(r: request_log::Model) -> Self {
        Self {
            id: r.id,
            model_id: r.model_id,
            total_tokens: r.total_tokens,
            charged_tokens: r.charged_tokens,
            estimated: r.estimated,
            status: r.status,
            duration_ms: r.duration_ms,
            created_at: r.created_at,
        }
    }
}
