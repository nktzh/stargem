use chrono::{Duration, Utc};
use sea_orm::{
    ActiveModelTrait, ActiveValue::Set, ColumnTrait, EntityTrait, IntoActiveModel, PaginatorTrait, QueryFilter,
    TransactionTrait,
};
use stargem_common::{ApiError, ApiResult, OrInternal, random_token, sha256_hex};
use uuid::Uuid;

use crate::dto::{MagicLinkResponse, TokenPair};
use crate::email::normalize_email;
use crate::entities::login_request::{self, APPROVED, CONSUMED, PENDING};
use crate::errors;
use crate::services::{tokens, users};
use crate::state::AppState;

const MAX_PENDING_PER_EMAIL: u64 = 5;
const POLL_INTERVAL_SECS: u32 = 2;

pub enum PollOutcome {
    Pending,
    Approved(TokenPair),
}

pub async fn start(state: &AppState, raw_email: &str) -> ApiResult<MagicLinkResponse> {
    let email = normalize_email(raw_email).ok_or_else(errors::invalid_email)?;
    let now = Utc::now();

    let pending = login_request::Entity::find()
        .filter(login_request::Column::Email.eq(&email))
        .filter(login_request::Column::Status.eq(PENDING))
        .filter(login_request::Column::ExpiresAt.gt(now))
        .count(&state.db)
        .await
        .or_internal()?;
    if pending >= MAX_PENDING_PER_EMAIL {
        return Err(errors::too_many_login_requests());
    }

    let link_token = random_token();
    let poll_secret = random_token();
    let expires_at = now + Duration::minutes(state.config.magic_link_ttl_minutes);
    let request = login_request::ActiveModel {
        id: Set(Uuid::new_v4()),
        email: Set(email.clone()),
        link_token_hash: Set(sha256_hex(&link_token)),
        poll_secret_hash: Set(sha256_hex(&poll_secret)),
        status: Set(PENDING.to_owned()),
        user_id: Set(None),
        created_at: Set(now),
        expires_at: Set(expires_at),
        approved_at: Set(None),
    }
    .insert(&state.db)
    .await
    .or_internal()?;

    let link = format!("{}/v1/auth/verify?token={link_token}", state.config.public_url);
    (state.link_sender)(&email, &link);
    tracing::info!(%email, request_id = %request.id, "выдана ссылка входа");

    Ok(MagicLinkResponse { request_id: request.id, poll_secret, expires_at, poll_interval_secs: POLL_INTERVAL_SECS })
}

pub async fn approve(state: &AppState, token: &str) -> ApiResult<String> {
    let txn = state.db.begin().await.or_internal()?;
    let request = login_request::Entity::find()
        .filter(login_request::Column::LinkTokenHash.eq(sha256_hex(token.trim())))
        .one(&txn)
        .await
        .or_internal()?
        .ok_or_else(errors::link_invalid)?;

    let now = Utc::now();
    if request.status != PENDING {
        return Err(errors::link_used());
    }
    if request.expires_at <= now {
        return Err(errors::link_expired());
    }

    let user = users::find_or_create(&txn, &request.email, now).await?;
    let email = request.email.clone();
    let mut active = request.into_active_model();
    active.status = Set(APPROVED.to_owned());
    active.user_id = Set(Some(user.id));
    active.approved_at = Set(Some(now));
    active.update(&txn).await.or_internal()?;
    txn.commit().await.or_internal()?;

    tracing::info!(%email, "вход подтверждён по ссылке");
    Ok(email)
}

pub async fn poll(state: &AppState, request_id: Uuid, poll_secret: &str) -> ApiResult<PollOutcome> {
    let txn = state.db.begin().await.or_internal()?;
    let request = login_request::Entity::find_by_id(request_id)
        .one(&txn)
        .await
        .or_internal()?
        .filter(|r| r.poll_secret_hash == sha256_hex(poll_secret))
        .ok_or_else(errors::login_request_not_found)?;

    let now = Utc::now();
    match request.status.as_str() {
        PENDING if request.expires_at <= now => Err(errors::link_expired()),
        PENDING => Ok(PollOutcome::Pending),
        APPROVED => {
            let user_id = request.user_id.ok_or_else(|| ApiError::internal("approved без user_id"))?;
            let mut active = request.into_active_model();
            active.status = Set(CONSUMED.to_owned());
            active.update(&txn).await.or_internal()?;

            let user = users::find(&txn, user_id).await?;
            let user = users::touch_login(&txn, user, now).await?;
            let pair = tokens::issue_pair(state, &txn, user).await?;
            txn.commit().await.or_internal()?;
            Ok(PollOutcome::Approved(pair))
        }
        _ => Err(errors::login_request_finished()),
    }
}
