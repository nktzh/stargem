use axum::Json;
use axum::extract::State;
use stargem_common::{ApiResult, AuthUser};

use crate::dto::{UpdateMeRequest, UserView};
use crate::services::users;
use crate::state::AppState;

pub async fn me(State(state): State<AppState>, auth: AuthUser) -> ApiResult<Json<UserView>> {
    let user = users::find(&state.db, auth.id).await?;
    Ok(Json(user.into()))
}

pub async fn update_me(
    State(state): State<AppState>,
    auth: AuthUser,
    Json(body): Json<UpdateMeRequest>,
) -> ApiResult<Json<UserView>> {
    let user = users::rename(&state.db, auth.id, &body.display_name).await?;
    Ok(Json(user.into()))
}
