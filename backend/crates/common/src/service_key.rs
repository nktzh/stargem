use axum::extract::{FromRef, FromRequestParts};
use axum::http::request::Parts;

use crate::ApiError;

pub const HEADER: &str = "x-service-key";

#[derive(Clone)]
pub struct ServiceKey(pub String);

impl ServiceKey {
    pub fn from_env() -> Self {
        let key = crate::config::required("SERVICE_API_KEY");
        assert!(key.len() >= 16, "SERVICE_API_KEY должен быть не короче 16 символов");
        Self(key)
    }
}

pub struct ServiceAuth;

impl<S> FromRequestParts<S> for ServiceAuth
where
    ServiceKey: FromRef<S>,
    S: Send + Sync,
{
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let expected = ServiceKey::from_ref(state);
        let got = parts.headers.get(HEADER).and_then(|v| v.to_str().ok()).unwrap_or("");
        if constant_time_eq(got.as_bytes(), expected.0.as_bytes()) {
            Ok(ServiceAuth)
        } else {
            Err(ApiError::forbidden("Неверный служебный ключ."))
        }
    }
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    a.iter().zip(b).fold(0u8, |acc, (x, y)| acc | (x ^ y)) == 0
}
