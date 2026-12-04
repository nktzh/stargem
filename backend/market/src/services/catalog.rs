use std::collections::HashMap;

use chrono::Utc;
use sea_orm::sea_query::OnConflict;
use sea_orm::{ActiveValue::Set, ColumnTrait, ConnectionTrait, EntityTrait, QueryFilter, QueryOrder, TransactionTrait};
use stargem_common::{ApiResult, OrInternal};

use crate::dto::catalog::{LabView, ModelView, ModelsQuery};
use crate::dto::internal::RegisterModelRequest;
use crate::entities::{lab, model};
use crate::errors;
use crate::state::AppState;

const ALL_LABS: &str = "all";

pub async fn find_model<C: ConnectionTrait>(db: &C, id: &str) -> ApiResult<model::Model> {
    model::Entity::find_by_id(id.to_owned()).one(db).await.or_internal()?.ok_or_else(errors::model_not_found)
}

pub async fn all_models<C: ConnectionTrait>(db: &C) -> ApiResult<HashMap<String, model::Model>> {
    let list = model::Entity::find().all(db).await.or_internal()?;
    Ok(list.into_iter().map(|m| (m.id.clone(), m)).collect())
}

async fn lab_names<C: ConnectionTrait>(db: &C) -> ApiResult<HashMap<String, String>> {
    let list = lab::Entity::find().all(db).await.or_internal()?;
    Ok(list.into_iter().map(|l| (l.id, l.name)).collect())
}

fn to_view(model: model::Model, labs: &HashMap<String, String>) -> ModelView {
    let lab_name = labs.get(&model.lab_id).cloned().unwrap_or_default();
    ModelView::new(model, lab_name)
}

pub async fn labs<C: ConnectionTrait>(db: &C) -> ApiResult<Vec<LabView>> {
    let labs = lab::Entity::find().order_by_asc(lab::Column::Sort).all(db).await.or_internal()?;
    let models = model::Entity::find().all(db).await.or_internal()?;
    Ok(labs
        .into_iter()
        .map(|l| LabView { models_count: models.iter().filter(|m| m.lab_id == l.id).count(), id: l.id, name: l.name })
        .collect())
}

pub async fn models<C: ConnectionTrait>(db: &C, query: ModelsQuery) -> ApiResult<Vec<ModelView>> {
    let mut select = model::Entity::find().order_by_desc(model::Column::AgentReady).order_by_asc(model::Column::Sort);
    if let Some(lab) = query.lab.filter(|l| !l.is_empty() && l != ALL_LABS) {
        select = select.filter(model::Column::LabId.eq(lab));
    }
    if query.agent == Some(true) {
        select = select.filter(model::Column::AgentReady.eq(true));
    }
    let labs = lab_names(db).await?;
    let needle = query.q.unwrap_or_default().trim().to_lowercase();
    Ok(select
        .all(db)
        .await
        .or_internal()?
        .into_iter()
        .map(|m| to_view(m, &labs))
        .filter(|m| needle.is_empty() || m.search_text().contains(&needle))
        .collect())
}

pub async fn model_view<C: ConnectionTrait>(db: &C, id: &str) -> ApiResult<ModelView> {
    let model = find_model(db, id).await?;
    Ok(to_view(model, &lab_names(db).await?))
}

pub async fn register_model(state: &AppState, id: &str, body: RegisterModelRequest) -> ApiResult<ModelView> {
    if !stargem_common::validation::is_slug(id) {
        return Err(errors::invalid_model_id());
    }
    let txn = state.db.begin().await.or_internal()?;
    lab::Entity::insert(lab::ActiveModel {
        id: Set(body.lab_id.clone()),
        name: Set(body.lab_name.clone()),
        sort: Set(0),
    })
    .on_conflict(OnConflict::column(lab::Column::Id).update_column(lab::Column::Name).to_owned())
    .exec_without_returning(&txn)
    .await
    .or_internal()?;

    model::Entity::insert(model::ActiveModel {
        id: Set(id.to_owned()),
        name: Set(body.name),
        lab_id: Set(body.lab_id),
        purpose: Set(body.purpose),
        context_label: Set(body.context_label),
        context_tokens: Set(body.context_tokens),
        price_rub_per_million: Set(body.price_rub_per_million.max(0)),
        is_free: Set(body.is_free),
        agent_ready: Set(true),
        sort: Set(0),
        updated_at: Set(Utc::now()),
    })
    .on_conflict(
        OnConflict::column(model::Column::Id)
            .update_columns([
                model::Column::Name,
                model::Column::LabId,
                model::Column::Purpose,
                model::Column::ContextLabel,
                model::Column::ContextTokens,
                model::Column::PriceRubPerMillion,
                model::Column::IsFree,
                model::Column::AgentReady,
                model::Column::UpdatedAt,
            ])
            .to_owned(),
    )
    .exec_without_returning(&txn)
    .await
    .or_internal()?;
    txn.commit().await.or_internal()?;

    model_view(&state.db, id).await
}
