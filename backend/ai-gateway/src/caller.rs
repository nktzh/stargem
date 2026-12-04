use axum::extract::{FromRef, FromRequestParts};
use axum::http::header::AUTHORIZATION;
use axum::http::request::Parts;
use stargem_common::{ApiError, AuthUser, JwtKeys};
use uuid::Uuid;

#[derive(Clone, Debug)]
pub enum Caller {
    User(AuthUser),
    Guest,
}

impl Caller {
    pub fn log_id(&self) -> Uuid {
        match self {
            Caller::User(u) => u.id,
            Caller::Guest => Uuid::nil(),
        }
    }

    pub fn user(&self) -> Option<&AuthUser> {
        match self {
            Caller::User(u) => Some(u),
            Caller::Guest => None,
        }
    }
}

impl<S> FromRequestParts<S> for Caller
where
    JwtKeys: FromRef<S>,
    S: Send + Sync,
{
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        if !parts.headers.contains_key(AUTHORIZATION) {
            return Ok(Caller::Guest);
        }
        AuthUser::from_request_parts(parts, state).await.map(Caller::User)
    }
}
