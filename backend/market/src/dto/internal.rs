use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Deserialize)]
pub struct RegisterModelRequest {
    pub name: String,
    pub lab_id: String,
    pub lab_name: String,
    pub purpose: String,
    pub context_label: String,
    pub context_tokens: i64,
    pub price_rub_per_million: i64,
    pub is_free: bool,
}

#[derive(Serialize)]
pub struct InternalBalanceResponse {
    pub model_id: String,
    pub tokens: i64,
    pub is_free: bool,
}

#[derive(Deserialize)]
pub struct UsageRequest {
    pub user_id: Uuid,
    pub model_id: String,
    pub tokens: i64,
    pub external_id: String,
    pub title: Option<String>,
}

#[derive(Serialize, Default)]
pub struct UsageResponse {
    pub charged: i64,
    pub balance: i64,
    pub duplicate: bool,
}
