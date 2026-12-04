use axum::Router;
use axum::routing::{get, post};
use stargem_common::server::health;

use crate::handlers::{magic_link, profile, session};
use crate::state::AppState;

pub fn router(state: AppState) -> Router {
    Router::new()
        .route("/health", get(health))
        .route("/v1/auth/magic-link", post(magic_link::request))
        .route("/v1/auth/magic-link/poll", post(magic_link::poll))
        .route("/v1/auth/verify", get(magic_link::verify))
        .route("/v1/auth/refresh", post(session::refresh))
        .route("/v1/auth/logout", post(session::logout))
        .route("/v1/auth/me", get(profile::me).patch(profile::update_me))
        .with_state(state)
}
