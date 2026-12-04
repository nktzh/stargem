use axum::Json;
use axum::extract::{Query, State};
use axum::http::StatusCode;
use axum::response::{Html, IntoResponse, Response};
use stargem_common::ApiResult;

use crate::dto::{MagicLinkRequest, MagicLinkResponse, PollRequest, PollResponse, VerifyQuery};
use crate::pages;
use crate::services::login::{self, PollOutcome};
use crate::state::AppState;

pub async fn request(
    State(state): State<AppState>,
    Json(body): Json<MagicLinkRequest>,
) -> ApiResult<Json<MagicLinkResponse>> {
    login::start(&state, &body.email).await.map(Json)
}

pub async fn verify(State(state): State<AppState>, Query(query): Query<VerifyQuery>) -> Response {
    match login::approve(&state, &query.token).await {
        Ok(email) => Html(pages::approved(&email)).into_response(),
        Err(e) if e.is_internal() => {
            (e.status, Html(pages::failed("Не удалось подтвердить вход. Попробуйте ещё раз."))).into_response()
        }
        Err(e) => (e.status, Html(pages::failed(&e.message))).into_response(),
    }
}

pub async fn poll(State(state): State<AppState>, Json(body): Json<PollRequest>) -> ApiResult<Response> {
    let response = match login::poll(&state, body.request_id, &body.poll_secret).await? {
        PollOutcome::Pending => (StatusCode::ACCEPTED, Json(PollResponse::Pending)).into_response(),
        PollOutcome::Approved(pair) => Json(PollResponse::Approved(pair)).into_response(),
    };
    Ok(response)
}
