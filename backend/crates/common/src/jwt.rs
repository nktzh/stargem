use axum::extract::{FromRef, FromRequestParts};
use axum::http::request::Parts;
use jsonwebtoken::{Algorithm, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::ApiError;

pub const ISSUER: &str = "stargem-auth";

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Claims {
    pub sub: Uuid,
    pub email: String,
    pub iss: String,
    pub iat: i64,
    pub exp: i64,
}

#[derive(Clone)]
pub struct JwtKeys {
    encoding: EncodingKey,
    decoding: DecodingKey,
}

impl JwtKeys {
    pub fn new(secret: &str) -> Self {
        assert!(secret.len() >= 32, "JWT_SECRET должен быть не короче 32 символов");
        Self {
            encoding: EncodingKey::from_secret(secret.as_bytes()).expect("ключ HS256"),
            decoding: DecodingKey::from_secret(secret.as_bytes()).expect("ключ HS256"),
        }
    }

    pub fn from_env() -> Self {
        Self::new(&crate::config::required("JWT_SECRET"))
    }

    pub fn issue(&self, user_id: Uuid, email: &str, ttl_secs: i64) -> String {
        let now = chrono::Utc::now().timestamp();
        let claims =
            Claims { sub: user_id, email: email.to_owned(), iss: ISSUER.to_owned(), iat: now, exp: now + ttl_secs };
        jsonwebtoken::encode(&Header::new(Algorithm::HS256), &claims, &self.encoding)
            .expect("подпись JWT HS256 не может завершиться ошибкой")
    }

    pub fn verify(&self, token: &str) -> Result<Claims, ApiError> {
        let mut validation = Validation::new(Algorithm::HS256);
        validation.set_issuer(&[ISSUER]);
        validation.leeway = 5;
        jsonwebtoken::decode::<Claims>(token, &self.decoding, &validation)
            .map(|d| d.claims)
            .map_err(|_| ApiError::unauthorized("Сессия истекла или недействительна. Войдите снова."))
    }
}

#[derive(Debug, Clone)]
pub struct AuthUser {
    pub id: Uuid,
    pub email: String,
}

impl<S> FromRequestParts<S> for AuthUser
where
    JwtKeys: FromRef<S>,
    S: Send + Sync,
{
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let header = parts
            .headers
            .get(axum::http::header::AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .ok_or_else(|| ApiError::unauthorized("Нужен вход в аккаунт."))?;
        let token = header
            .strip_prefix("Bearer ")
            .ok_or_else(|| ApiError::unauthorized("Неверный заголовок Authorization."))?;
        let keys = JwtKeys::from_ref(state);
        let claims = keys.verify(token.trim())?;
        Ok(AuthUser { id: claims.sub, email: claims.email })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const SECRET: &str = "test-secret-test-secret-test-secret-123";

    #[test]
    fn issue_and_verify_roundtrip() {
        let keys = JwtKeys::new(SECRET);
        let id = Uuid::new_v4();
        let token = keys.issue(id, "a@b.ru", 60);
        let claims = keys.verify(&token).unwrap();
        assert_eq!(claims.sub, id);
        assert_eq!(claims.email, "a@b.ru");
    }

    #[test]
    fn rejects_other_secret() {
        let token = JwtKeys::new(SECRET).issue(Uuid::new_v4(), "a@b.ru", 60);
        let other = JwtKeys::new("another-secret-another-secret-another");
        assert!(other.verify(&token).is_err());
    }

    #[test]
    fn rejects_expired() {
        let keys = JwtKeys::new(SECRET);
        let token = keys.issue(Uuid::new_v4(), "a@b.ru", -60);
        assert!(keys.verify(&token).is_err());
    }
}
