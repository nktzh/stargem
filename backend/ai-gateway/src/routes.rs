use axum::Router;
use axum::routing::{get, post};
use stargem_common::server::health;

use crate::handlers::{chat, models, usage};
use crate::state::AppState;

pub fn router(state: AppState) -> Router {
    Router::new()
        .route("/health", get(health))
        .route("/v1/ai/models", get(models::list))
        .route("/v1/ai/chat/completions", post(chat::completions))
        .route("/v1/ai/me/usage", get(usage::list))
        .with_state(state)
}
