use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::entities::operation;

#[derive(Serialize)]
pub struct BalanceView {
    pub model_id: String,
    pub model_name: String,
    pub tokens: i64,
    pub value_rub: i64,
    pub is_free: bool,
    pub agent_ready: bool,
}

#[derive(Serialize)]
pub struct BalancesResponse {
    pub balances: Vec<BalanceView>,
    pub total_value_rub: i64,
}

#[derive(Serialize)]
pub struct OperationView {
    pub id: Uuid,
    pub kind: String,
    pub model_id: String,
    pub title: String,
    pub tokens: i64,
    pub amount_rub: i64,
    pub created_at: DateTime<Utc>,
}

impl From<operation::Model> for OperationView {
    fn from(o: operation::Model) -> Self {
        Self {
            id: o.id,
            kind: o.kind,
            model_id: o.model_id,
            title: o.title,
            tokens: o.tokens,
            amount_rub: o.amount_rub,
            created_at: o.created_at,
        }
    }
}

#[derive(Deserialize)]
pub struct PurchaseRequest {
    pub model_id: String,
    pub volume_millions: i64,
}

#[derive(Serialize)]
pub struct PurchaseResponse {
    pub model_id: String,
    pub tokens_added: i64,
    pub amount_rub: i64,
    pub balance: i64,
}
