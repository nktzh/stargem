use serde::{Deserialize, Serialize};

use crate::entities::model;

#[derive(Serialize)]
pub struct LabView {
    pub id: String,
    pub name: String,
    pub models_count: usize,
}

#[derive(Deserialize)]
pub struct ModelsQuery {
    pub lab: Option<String>,
    pub q: Option<String>,
    pub agent: Option<bool>,
}

#[derive(Serialize)]
pub struct ModelView {
    pub id: String,
    pub name: String,
    pub lab_id: String,
    pub lab: String,
    pub purpose: String,
    pub context_label: String,
    pub context_tokens: i64,
    pub price_rub_per_million: i64,
    pub is_free: bool,
    pub agent_ready: bool,
}

impl ModelView {
    pub fn new(model: model::Model, lab_name: String) -> Self {
        Self {
            lab: lab_name,
            id: model.id,
            name: model.name,
            lab_id: model.lab_id,
            purpose: model.purpose,
            context_label: model.context_label,
            context_tokens: model.context_tokens,
            price_rub_per_million: model.price_rub_per_million,
            is_free: model.is_free,
            agent_ready: model.agent_ready,
        }
    }

    pub fn search_text(&self) -> String {
        format!("{} {} {}", self.name, self.lab, self.purpose).to_lowercase()
    }
}
