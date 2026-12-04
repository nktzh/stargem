use axum::Router;
use axum::routing::{get, post, put};
use stargem_common::server::health;

use crate::handlers::{account, catalog, internal};
use crate::state::AppState;

pub fn router(state: AppState) -> Router {
    Router::new()
        .route("/health", get(health))
        .route("/v1/market/labs", get(catalog::labs))
        .route("/v1/market/models", get(catalog::models))
        .route("/v1/market/models/{id}", get(catalog::model))
        .route("/v1/market/me/balances", get(account::balances))
        .route("/v1/market/me/operations", get(account::operations))
        .route("/v1/market/purchases", post(account::purchase))
        .route("/internal/v1/models/{id}", put(internal::register_model))
        .route("/internal/v1/balances/{user_id}/{model_id}", get(internal::balance))
        .route("/internal/v1/usage", post(internal::usage))
        .with_state(state)
}
