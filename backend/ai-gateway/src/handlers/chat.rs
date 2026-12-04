use std::time::Instant;

use axum::Json;
use axum::extract::State;
use axum::response::{IntoResponse, Response};
use serde_json::{Value, json};
use stargem_common::ApiResult;
use uuid::Uuid;

use crate::caller::Caller;
use crate::chat::journal::{self, Outcome};
use crate::chat::prepare::prepare;
use crate::chat::stream::stream_response;
use crate::chat::upstream::send_with_retry;
use crate::chat::usage::{Usage, generated_chars};
use crate::chat::{RequestContext, billing};
use crate::entities::request_log::STATUS_OK;
use crate::errors;
use crate::state::AppState;

pub async fn completions(
    State(state): State<AppState>,
    caller: Caller,
    Json(body): Json<Value>,
) -> ApiResult<Response> {
    if !body.is_object() {
        return Err(errors::invalid_body());
    }
    let prepared = prepare(&state, &caller, body).await?;
    let ctx = RequestContext { id: Uuid::new_v4(), started: Instant::now(), caller, prepared };

    let response = match send_with_retry(&state, &ctx.prepared).await {
        Ok(r) => r,
        Err(e) => {
            let err = errors::provider_unreachable(&e);
            journal::write(&state, &ctx, Outcome::failed(err.message.clone())).await;
            return Err(err);
        }
    };
    if !response.status().is_success() {
        let status = response.status();
        let text = response.text().await.unwrap_or_default();
        tracing::warn!(
            model = %ctx.prepared.model.id,
            %status,
            body = %text.chars().take(500).collect::<String>(),
            "ошибка провайдера"
        );
        let err = errors::provider_error(status, &text);
        journal::write(&state, &ctx, Outcome::failed(err.message.clone())).await;
        return Err(err);
    }

    if ctx.prepared.stream {
        return Ok(stream_response(state, ctx, response));
    }

    let mut payload: Value = response.json().await.map_err(|e| errors::provider_invalid_response(&e))?;
    let usage = Usage::from_json(&payload)
        .unwrap_or_else(|| Usage::estimate(ctx.prepared.prompt_chars, generated_chars(&payload)));
    let charge = billing::charge(&state, &ctx, usage).await;
    journal::write(&state, &ctx, Outcome { usage, charged: charge.charged, status: STATUS_OK, error: None }).await;

    payload["model"] = json!(ctx.prepared.model.id);
    payload["stargem"] = json!({
        "request_id": ctx.id,
        "charged": charge.charged,
        "balance": charge.balance,
        "estimated": usage.estimated,
    });
    Ok(Json(payload).into_response())
}
