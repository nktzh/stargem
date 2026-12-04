use axum::Json;
use axum::extract::{Path, State};
use stargem_common::{ApiResult, ServiceAuth};
use uuid::Uuid;

use crate::dto::catalog::ModelView;
use crate::dto::internal::{InternalBalanceResponse, RegisterModelRequest, UsageRequest, UsageResponse};
use crate::services::catalog::{self, find_model};
use crate::services::ledger;
use crate::state::AppState;

pub async fn register_model(
    State(state): State<AppState>,
    _service: ServiceAuth,
    Path(id): Path<String>,
    Json(body): Json<RegisterModelRequest>,
) -> ApiResult<Json<ModelView>> {
    catalog::register_model(&state, &id, body).await.map(Json)
}

pub async fn balance(
    State(state): State<AppState>,
    _service: ServiceAuth,
    Path((user_id, model_id)): Path<(Uuid, String)>,
) -> ApiResult<Json<InternalBalanceResponse>> {
    let model = find_model(&state.db, &model_id).await?;
    ledger::ensure_account(&state.db, user_id, state.config.welcome_bonus_tokens).await?;
    let tokens = ledger::balance_of(&state.db, user_id, &model_id).await?;
    Ok(Json(InternalBalanceResponse { model_id, tokens, is_free: model.is_free }))
}

pub async fn usage(
    State(state): State<AppState>,
    _service: ServiceAuth,
    Json(body): Json<UsageRequest>,
) -> ApiResult<Json<UsageResponse>> {
    let model = find_model(&state.db, &body.model_id).await?;
    if model.is_free || body.tokens <= 0 {
        return Ok(Json(UsageResponse::default()));
    }
    ledger::ensure_account(&state.db, body.user_id, state.config.welcome_bonus_tokens).await?;
    let title = body.title.unwrap_or_else(|| format!("Работа агента · {}", model.name));
    let debit = ledger::debit(&state.db, body.user_id, &model, body.tokens, &title, &body.external_id).await?;
    Ok(Json(UsageResponse { charged: debit.charged, balance: debit.balance, duplicate: debit.duplicate }))
}
