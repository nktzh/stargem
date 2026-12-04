use chrono::{Duration, Utc};
use sea_orm::{
    ActiveModelTrait, ActiveValue::Set, ColumnTrait, ConnectionTrait, EntityTrait, IntoActiveModel, QueryFilter,
    TransactionTrait,
};
use stargem_common::{ApiResult, OrInternal, random_token, sha256_hex};
use uuid::Uuid;

use crate::dto::TokenPair;
use crate::entities::{refresh_session, user};
use crate::errors;
use crate::services::users;
use crate::state::AppState;

const TOKEN_TYPE: &str = "Bearer";

pub async fn issue_pair<C: ConnectionTrait>(state: &AppState, db: &C, user: user::Model) -> ApiResult<TokenPair> {
    let refresh_token = random_token();
    let now = Utc::now();
    refresh_session::ActiveModel {
        id: Set(Uuid::new_v4()),
        user_id: Set(user.id),
        token_hash: Set(sha256_hex(&refresh_token)),
        created_at: Set(now),
        expires_at: Set(now + Duration::days(state.config.refresh_ttl_days)),
        revoked_at: Set(None),
    }
    .insert(db)
    .await
    .or_internal()?;

    Ok(TokenPair {
        access_token: state.jwt.issue(user.id, &user.email, state.config.access_ttl_secs),
        refresh_token,
        token_type: TOKEN_TYPE,
        expires_in: state.config.access_ttl_secs,
        user: user.into(),
    })
}

pub async fn rotate(state: &AppState, refresh_token: &str) -> ApiResult<TokenPair> {
    let txn = state.db.begin().await.or_internal()?;
    let now = Utc::now();
    let session = find_session(&txn, refresh_token)
        .await?
        .filter(|s| s.revoked_at.is_none() && s.expires_at > now)
        .ok_or_else(errors::session_expired)?;
    let user = users::find(&txn, session.user_id).await?;

    let mut active = session.into_active_model();
    active.revoked_at = Set(Some(now));
    active.update(&txn).await.or_internal()?;

    let pair = issue_pair(state, &txn, user).await?;
    txn.commit().await.or_internal()?;
    Ok(pair)
}

pub async fn revoke(state: &AppState, refresh_token: &str) -> ApiResult<()> {
    let Some(session) = find_session(&state.db, refresh_token).await?.filter(|s| s.revoked_at.is_none()) else {
        return Ok(());
    };
    let mut active = session.into_active_model();
    active.revoked_at = Set(Some(Utc::now()));
    active.update(&state.db).await.or_internal()?;
    Ok(())
}

async fn find_session<C: ConnectionTrait>(db: &C, refresh_token: &str) -> ApiResult<Option<refresh_session::Model>> {
    refresh_session::Entity::find()
        .filter(refresh_session::Column::TokenHash.eq(sha256_hex(refresh_token)))
        .one(db)
        .await
        .or_internal()
}
