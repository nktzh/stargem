use chrono::{DateTime, Utc};
use sea_orm::{
    ActiveModelTrait, ActiveValue::Set, ColumnTrait, ConnectionTrait, EntityTrait, IntoActiveModel, QueryFilter,
};
use stargem_common::{ApiResult, OrInternal};
use uuid::Uuid;

use crate::email::default_display_name;
use crate::entities::user;
use crate::errors;

const DISPLAY_NAME_MAX_CHARS: usize = 80;

pub async fn find<C: ConnectionTrait>(db: &C, id: Uuid) -> ApiResult<user::Model> {
    user::Entity::find_by_id(id).one(db).await.or_internal()?.ok_or_else(errors::user_not_found)
}

pub async fn find_or_create<C: ConnectionTrait>(db: &C, email: &str, now: DateTime<Utc>) -> ApiResult<user::Model> {
    let existing = user::Entity::find().filter(user::Column::Email.eq(email)).one(db).await.or_internal()?;
    if let Some(user) = existing {
        return Ok(user);
    }
    user::ActiveModel {
        id: Set(Uuid::new_v4()),
        email: Set(email.to_owned()),
        display_name: Set(default_display_name(email)),
        created_at: Set(now),
        last_login_at: Set(None),
    }
    .insert(db)
    .await
    .or_internal()
}

pub async fn touch_login<C: ConnectionTrait>(db: &C, user: user::Model, now: DateTime<Utc>) -> ApiResult<user::Model> {
    let mut active = user.into_active_model();
    active.last_login_at = Set(Some(now));
    active.update(db).await.or_internal()
}

pub async fn rename<C: ConnectionTrait>(db: &C, id: Uuid, display_name: &str) -> ApiResult<user::Model> {
    let name = display_name.trim();
    if name.is_empty() || name.chars().count() > DISPLAY_NAME_MAX_CHARS {
        return Err(errors::invalid_name());
    }
    let mut active = find(db, id).await?.into_active_model();
    active.display_name = Set(name.to_owned());
    active.update(db).await.or_internal()
}
