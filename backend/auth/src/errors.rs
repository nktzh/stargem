use stargem_common::ApiError;

pub fn invalid_email() -> ApiError {
    ApiError::bad_request("invalid_email", "Проверьте адрес: нужен символ @ и домен, например name@mail.ru.")
}

pub fn invalid_name() -> ApiError {
    ApiError::bad_request("invalid_name", "Имя должно быть от 1 до 80 символов.")
}

pub fn too_many_login_requests() -> ApiError {
    ApiError::too_many_requests("Слишком много запросов входа. Подождите несколько минут.")
}

pub fn link_invalid() -> ApiError {
    ApiError::not_found("Ссылка недействительна. Запросите новую в приложении.")
}

pub fn link_used() -> ApiError {
    ApiError::conflict("link_used", "Ссылка уже использована. Вернитесь в приложение.")
}

pub fn link_expired() -> ApiError {
    ApiError::gone("link_expired", "Срок действия ссылки истёк. Запросите новую.")
}

pub fn login_request_not_found() -> ApiError {
    ApiError::not_found("Запрос входа не найден.")
}

pub fn login_request_finished() -> ApiError {
    ApiError::conflict("link_used", "Этот запрос входа уже завершён.")
}

pub fn session_expired() -> ApiError {
    ApiError::unauthorized("Сессия истекла. Войдите снова.")
}

pub fn user_not_found() -> ApiError {
    ApiError::unauthorized("Пользователь не найден.")
}
