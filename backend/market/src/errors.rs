use stargem_common::ApiError;

use crate::services::pricing::{VOLUME_MAX, VOLUME_MIN};

pub fn model_not_found() -> ApiError {
    ApiError::not_found("Модель не найдена.")
}

pub fn invalid_volume() -> ApiError {
    ApiError::bad_request("invalid_volume", format!("Объём — от {VOLUME_MIN} до {VOLUME_MAX} млн токенов."))
}

pub fn free_model() -> ApiError {
    ApiError::bad_request("free_model", "Модель бесплатная — токены покупать не нужно.")
}

pub fn invalid_model_id() -> ApiError {
    ApiError::bad_request("invalid_id", "Идентификатор модели: латиница, цифры, - _ .")
}
