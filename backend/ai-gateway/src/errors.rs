use reqwest::StatusCode;
use serde_json::Value;
use stargem_common::ApiError;

use crate::registry::{ModelConfig, Provider};

const SIGN_IN_REQUIRED: &str = "sign_in_required";

pub fn invalid_body() -> ApiError {
    ApiError::bad_request("invalid_body", "Тело запроса — JSON-объект.")
}

pub fn model_required() -> ApiError {
    ApiError::bad_request("model_required", "Укажите модель в поле model.")
}

pub fn messages_required() -> ApiError {
    ApiError::bad_request("messages_required", "Нужен массив messages.")
}

pub fn model_not_connected(model_id: &str) -> ApiError {
    ApiError::not_found(format!("Модель {model_id} не подключена."))
}

pub fn model_unavailable(model: &ModelConfig, provider: &Provider) -> ApiError {
    ApiError::service_unavailable(
        "model_unavailable",
        format!("Модель {} недоступна: не задан ключ {} в .env ai-gateway.", model.name, provider.config.api_key_env),
    )
}

pub fn tools_unsupported(model: &ModelConfig) -> ApiError {
    ApiError::bad_request(
        "tools_unsupported",
        format!("{} не умеет вызывать инструменты. Выберите другую модель для агента.", model.name),
    )
}

pub fn guests_disabled() -> ApiError {
    ApiError::unauthorized_with(SIGN_IN_REQUIRED, "Войдите в аккаунт, чтобы пользоваться моделями.")
}

pub fn paid_model_for_guest(model: &ModelConfig) -> ApiError {
    ApiError::unauthorized_with(
        SIGN_IN_REQUIRED,
        format!("{} — платная модель. Войдите в аккаунт или выберите бесплатную модель.", model.name),
    )
}

pub fn market_unavailable() -> ApiError {
    ApiError::bad_gateway("Маркет временно недоступен: не удалось проверить баланс токенов.")
}

pub fn insufficient_tokens(model: &ModelConfig) -> ApiError {
    ApiError::payment_required(
        "insufficient_tokens",
        format!("Токены модели {} закончились. Пополните баланс в маркетплейсе.", model.name),
    )
}

pub fn provider_unreachable(err: &reqwest::Error) -> ApiError {
    ApiError::bad_gateway(format!("Не удалось связаться с провайдером: {err}"))
}

pub fn provider_invalid_response(err: &reqwest::Error) -> ApiError {
    ApiError::bad_gateway(format!("Провайдер прислал неверный ответ: {err}"))
}

pub fn provider_error(status: StatusCode, body: &str) -> ApiError {
    let detail = provider_detail(body);
    let message = match status.as_u16() {
        401 | 403 => "Провайдер отклонил ключ API. Проверьте ключ в .env ai-gateway.".to_owned(),
        404 => format!("Провайдер не нашёл модель. Проверьте поле upstream в models.toml. {detail}"),
        429 => "Провайдер ограничил частоту запросов. Подождите и повторите.".to_owned(),
        502..=504 | 529 => {
            format!("Провайдер сейчас перегружен ({status}). Повторите через минуту или выберите другую модель.")
        }
        _ => format!("Провайдер ответил ошибкой {status}: {detail}"),
    };
    ApiError::bad_gateway(message)
}

fn provider_detail(body: &str) -> String {
    serde_json::from_str::<Value>(body)
        .ok()
        .and_then(|v| {
            v.pointer("/error/message")
                .or_else(|| v.get("detail"))
                .or_else(|| v.get("message"))
                .and_then(Value::as_str)
                .map(str::to_owned)
        })
        .unwrap_or_else(|| body.chars().take(300).collect())
}
