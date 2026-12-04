use axum::Json;
use axum::extract::State;
use axum::http::StatusCode;
use stargem_common::ApiResult;

use crate::dto::{RefreshRequest, TokenPair};
use crate::services::tokens;
use crate::state::AppState;

pub async fn refresh(State(state): State<AppState>, Json(body): Json<RefreshRequest>) -> ApiResult<Json<TokenPair>> {
    tokens::rotate(&state, &body.refresh_token).await.map(Json)
}

pub async fn logout(State(state): State<AppState>, Json(body): Json<RefreshRequest>) -> ApiResult<StatusCode> {
    tokens::revoke(&state, &body.refresh_token).await?;
    Ok(StatusCode::NO_CONTENT)
}
