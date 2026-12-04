use axum::Json;
use axum::extract::{Query, State};
use sea_orm::{ColumnTrait, EntityTrait, QueryFilter, QueryOrder, QuerySelect};
use stargem_common::{ApiResult, AuthUser, LimitQuery, OrInternal};

use crate::dto::UsageView;
use crate::entities::request_log;
use crate::state::AppState;

pub async fn list(
    State(state): State<AppState>,
    user: AuthUser,
    Query(limit): Query<LimitQuery>,
) -> ApiResult<Json<Vec<UsageView>>> {
    let rows = request_log::Entity::find()
        .filter(request_log::Column::UserId.eq(user.id))
        .order_by_desc(request_log::Column::CreatedAt)
        .limit(limit.value())
        .all(&state.db)
        .await
        .or_internal()?;
    Ok(Json(rows.into_iter().map(UsageView::from).collect()))
}
