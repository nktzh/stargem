use axum::Json;
use axum::extract::{Query, State};
use sea_orm::{ColumnTrait, EntityTrait, QueryFilter, QueryOrder, QuerySelect, TransactionTrait};
use stargem_common::{ApiResult, AuthUser, LimitQuery, OrInternal};

use crate::dto::account::{BalanceView, BalancesResponse, OperationView, PurchaseRequest, PurchaseResponse};
use crate::entities::{balance, operation};
use crate::errors;
use crate::services::catalog::{all_models, find_model};
use crate::services::ledger::{self, Entry};
use crate::services::pricing::{TOKENS_PER_MILLION, cost_rub, is_valid_volume};
use crate::state::AppState;

pub async fn balances(State(state): State<AppState>, user: AuthUser) -> ApiResult<Json<BalancesResponse>> {
    ledger::ensure_account(&state.db, user.id, state.config.welcome_bonus_tokens).await?;
    let rows =
        balance::Entity::find().filter(balance::Column::UserId.eq(user.id)).all(&state.db).await.or_internal()?;
    let models = all_models(&state.db).await?;

    let mut list: Vec<BalanceView> = rows
        .into_iter()
        .filter(|b| b.tokens > 0)
        .filter_map(|b| {
            let model = models.get(&b.model_id)?;
            Some(BalanceView {
                value_rub: cost_rub(b.tokens, model.price_rub_per_million),
                model_name: model.name.clone(),
                model_id: b.model_id,
                tokens: b.tokens,
                is_free: model.is_free,
                agent_ready: model.agent_ready,
            })
        })
        .collect();
    list.sort_by(|a, b| b.agent_ready.cmp(&a.agent_ready).then(b.value_rub.cmp(&a.value_rub)));
    let total_value_rub = list.iter().map(|b| b.value_rub).sum();
    Ok(Json(BalancesResponse { balances: list, total_value_rub }))
}

pub async fn operations(
    State(state): State<AppState>,
    user: AuthUser,
    Query(limit): Query<LimitQuery>,
) -> ApiResult<Json<Vec<OperationView>>> {
    ledger::ensure_account(&state.db, user.id, state.config.welcome_bonus_tokens).await?;
    let rows = operation::Entity::find()
        .filter(operation::Column::UserId.eq(user.id))
        .order_by_desc(operation::Column::CreatedAt)
        .limit(limit.value())
        .all(&state.db)
        .await
        .or_internal()?;
    Ok(Json(rows.into_iter().map(OperationView::from).collect()))
}

pub async fn purchase(
    State(state): State<AppState>,
    user: AuthUser,
    Json(body): Json<PurchaseRequest>,
) -> ApiResult<Json<PurchaseResponse>> {
    if !is_valid_volume(body.volume_millions) {
        return Err(errors::invalid_volume());
    }
    let model = find_model(&state.db, &body.model_id).await?;
    if model.is_free {
        return Err(errors::free_model());
    }
    ledger::ensure_account(&state.db, user.id, state.config.welcome_bonus_tokens).await?;

    let tokens = body.volume_millions * TOKENS_PER_MILLION;
    let amount_rub = body.volume_millions * model.price_rub_per_million;
    let title = format!("Покупка · {}, {} млн", model.name, body.volume_millions);
    let txn = state.db.begin().await.or_internal()?;
    let entry = Entry {
        user_id: user.id,
        model_id: &model.id,
        kind: operation::PURCHASE,
        title: &title,
        tokens,
        amount_rub,
        external_id: None,
    };
    let balance = ledger::credit(&txn, entry).await?;
    txn.commit().await.or_internal()?;

    tracing::info!(user = %user.id, model = %model.id, tokens, "покупка токенов");
    Ok(Json(PurchaseResponse { model_id: model.id, tokens_added: tokens, amount_rub, balance }))
}
