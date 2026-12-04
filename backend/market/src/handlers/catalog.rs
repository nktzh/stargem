use axum::Json;
use axum::extract::{Path, Query, State};
use stargem_common::ApiResult;

use crate::dto::catalog::{LabView, ModelView, ModelsQuery};
use crate::services::catalog;
use crate::state::AppState;

pub async fn labs(State(state): State<AppState>) -> ApiResult<Json<Vec<LabView>>> {
    catalog::labs(&state.db).await.map(Json)
}

pub async fn models(
    State(state): State<AppState>,
    Query(query): Query<ModelsQuery>,
) -> ApiResult<Json<Vec<ModelView>>> {
    catalog::models(&state.db, query).await.map(Json)
}

pub async fn model(State(state): State<AppState>, Path(id): Path<String>) -> ApiResult<Json<ModelView>> {
    catalog::model_view(&state.db, &id).await.map(Json)
}
