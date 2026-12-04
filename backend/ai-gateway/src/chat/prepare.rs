use serde_json::{Map, Value, json};
use stargem_common::{ApiResult, AuthUser};

use crate::caller::Caller;
use crate::errors;
use crate::registry::{ModelConfig, Provider};
use crate::state::AppState;

pub struct Prepared {
    pub model: ModelConfig,
    pub provider_name: String,
    pub url: String,
    pub api_key: String,
    pub body: Value,
    pub stream: bool,
    pub prompt_chars: usize,
}

const UNSUPPORTED_FIELDS: [&str; 1] = ["user"];

pub async fn prepare(state: &AppState, caller: &Caller, mut body: Value) -> ApiResult<Prepared> {
    let model_id = body.get("model").and_then(Value::as_str).ok_or_else(errors::model_required)?.to_owned();
    let model = state.registry.model(&model_id).cloned().ok_or_else(|| errors::model_not_connected(&model_id))?;
    let provider = state.registry.provider_for(&model);
    let api_key = provider.api_key.clone().ok_or_else(|| errors::model_unavailable(&model, provider))?;

    validate_body(&body, &model)?;
    if let Some(user) = authorize(state, caller, &model)? {
        ensure_balance(state, user, &model).await?;
    }

    let stream = body.get("stream").and_then(Value::as_bool).unwrap_or(false);
    let prompt_chars = body.get("messages").map_or(0, |m| m.to_string().len());
    rewrite_for_provider(body.as_object_mut().expect("тело — объект"), &model, stream);

    Ok(Prepared {
        url: chat_url(provider),
        provider_name: provider.config.id.clone(),
        model,
        api_key,
        body,
        stream,
        prompt_chars,
    })
}

fn validate_body(body: &Value, model: &ModelConfig) -> ApiResult<()> {
    if !body.get("messages").is_some_and(Value::is_array) {
        return Err(errors::messages_required());
    }
    if body.get("tools").is_some_and(|t| !t.is_null()) && !model.tools {
        return Err(errors::tools_unsupported(model));
    }
    Ok(())
}

fn authorize<'a>(state: &AppState, caller: &'a Caller, model: &ModelConfig) -> ApiResult<Option<&'a AuthUser>> {
    match caller {
        Caller::User(user) => Ok(Some(user)),
        Caller::Guest if model.free && state.allow_guests => Ok(None),
        Caller::Guest if model.free => Err(errors::guests_disabled()),
        Caller::Guest => Err(errors::paid_model_for_guest(model)),
    }
}

async fn ensure_balance(state: &AppState, user: &AuthUser, model: &ModelConfig) -> ApiResult<()> {
    if model.free {
        return Ok(());
    }
    let balance = state.market.balance(user.id, &model.id).await.map_err(|e| {
        tracing::error!(error = %e, "market недоступен");
        errors::market_unavailable()
    })?;
    if !balance.is_free && balance.tokens <= 0 {
        return Err(errors::insufficient_tokens(model));
    }
    Ok(())
}

fn rewrite_for_provider(body: &mut Map<String, Value>, model: &ModelConfig, stream: bool) {
    body.insert("model".into(), json!(model.upstream));
    if stream {
        body.insert("stream_options".into(), json!({ "include_usage": true }));
    }
    if let Some(max) = model.max_tokens.filter(|_| !body.contains_key("max_tokens")) {
        body.insert("max_tokens".into(), json!(max));
    }
    for field in UNSUPPORTED_FIELDS {
        body.remove(field);
    }
}

fn chat_url(provider: &Provider) -> String {
    format!("{}/chat/completions", provider.config.base_url.trim_end_matches('/'))
}
