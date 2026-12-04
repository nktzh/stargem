use chrono::Utc;
use sea_orm::{ActiveModelTrait, ActiveValue::Set};

use crate::chat::RequestContext;
use crate::chat::usage::Usage;
use crate::entities::request_log::{self, STATUS_UPSTREAM_ERROR};
use crate::state::AppState;

pub struct Outcome {
    pub usage: Usage,
    pub charged: i64,
    pub status: &'static str,
    pub error: Option<String>,
}

impl Outcome {
    pub fn failed(error: String) -> Self {
        Self { usage: Usage::default(), charged: 0, status: STATUS_UPSTREAM_ERROR, error: Some(error) }
    }
}

pub async fn write(state: &AppState, ctx: &RequestContext, outcome: Outcome) {
    let prepared = &ctx.prepared;
    let row = request_log::ActiveModel {
        id: Set(ctx.id),
        user_id: Set(ctx.caller.log_id()),
        model_id: Set(prepared.model.id.clone()),
        provider: Set(prepared.provider_name.clone()),
        stream: Set(prepared.stream),
        prompt_tokens: Set(outcome.usage.prompt),
        completion_tokens: Set(outcome.usage.completion),
        total_tokens: Set(outcome.usage.total),
        estimated: Set(outcome.usage.estimated),
        charged_tokens: Set(outcome.charged),
        status: Set(outcome.status.to_owned()),
        error: Set(outcome.error),
        duration_ms: Set(ctx.started.elapsed().as_millis() as i64),
        created_at: Set(Utc::now()),
    };
    if let Err(e) = row.insert(&state.db).await {
        tracing::error!(error = %e, "не удалось записать журнал запроса");
    }
}
