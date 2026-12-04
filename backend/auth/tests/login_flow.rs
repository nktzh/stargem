use std::sync::{Arc, Mutex};

use auth::{AppState, Config, connect, router};
use axum::Router;
use axum::body::Body;
use axum::http::{Request, StatusCode, header};
use http_body_util::BodyExt;
use serde_json::{Value, json};
use stargem_common::JwtKeys;
use tower::ServiceExt;

const SECRET: &str = "integration-test-secret-integration-test";

struct Harness {
    app: Router,
    links: Arc<Mutex<Vec<String>>>,
}

async fn harness() -> Option<Harness> {
    stargem_common::config::load_dotenv();
    let url = stargem_common::config::optional("AUTH_TEST_DATABASE_URL")?;
    let db = {
        static MIGRATE: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());
        let _guard = MIGRATE.lock().await;
        connect(&url).await
    };
    let links: Arc<Mutex<Vec<String>>> = Arc::default();
    let sink = links.clone();
    let state = AppState {
        db,
        jwt: JwtKeys::new(SECRET),
        config: Config {
            host: "127.0.0.1".into(),
            port: 0,
            database_url: url,
            public_url: "http://auth.test".into(),
            access_ttl_secs: 60,
            refresh_ttl_days: 1,
            magic_link_ttl_minutes: 5,
        },
        link_sender: Arc::new(move |_email: &str, link: &str| sink.lock().unwrap().push(link.to_owned())),
    };
    Some(Harness { app: router(state), links })
}

async fn call(
    app: &Router,
    method: &str,
    uri: &str,
    body: Option<Value>,
    bearer: Option<&str>,
) -> (StatusCode, Value, String) {
    let mut req = Request::builder().method(method).uri(uri);
    if let Some(t) = bearer {
        req = req.header(header::AUTHORIZATION, format!("Bearer {t}"));
    }
    let req = match body {
        Some(b) => req.header(header::CONTENT_TYPE, "application/json").body(Body::from(b.to_string())),
        None => req.body(Body::empty()),
    }
    .unwrap();
    let res = app.clone().oneshot(req).await.unwrap();
    let status = res.status();
    let bytes = res.into_body().collect().await.unwrap().to_bytes();
    let text = String::from_utf8_lossy(&bytes).to_string();
    (status, serde_json::from_str(&text).unwrap_or(Value::Null), text)
}

fn unique_email() -> String {
    format!("user-{}@example.com", uuid::Uuid::new_v4().simple())
}

#[tokio::test]
async fn full_magic_link_flow() {
    let Some(h) = harness().await else {
        eprintln!("AUTH_TEST_DATABASE_URL не задан — тест пропущен");
        return;
    };
    let email = unique_email();

    let (status, started, _) =
        call(&h.app, "POST", "/v1/auth/magic-link", Some(json!({ "email": email.to_uppercase() })), None).await;
    assert_eq!(status, StatusCode::OK);
    let poll = json!({ "request_id": started["request_id"], "poll_secret": started["poll_secret"] });

    let (status, body, _) = call(&h.app, "POST", "/v1/auth/magic-link/poll", Some(poll.clone()), None).await;
    assert_eq!(status, StatusCode::ACCEPTED);
    assert_eq!(body["status"], "pending");

    let wrong = json!({ "request_id": started["request_id"], "poll_secret": "nope" });
    let (status, _, _) = call(&h.app, "POST", "/v1/auth/magic-link/poll", Some(wrong), None).await;
    assert_eq!(status, StatusCode::NOT_FOUND);

    let link = h.links.lock().unwrap().pop().expect("ссылка отправлена");
    let path = link.strip_prefix("http://auth.test").unwrap();
    let (status, _, html) = call(&h.app, "GET", path, None, None).await;
    assert_eq!(status, StatusCode::OK);
    assert!(html.contains("Вход подтверждён"));
    assert!(html.contains(&email));

    let (status, _, _) = call(&h.app, "GET", path, None, None).await;
    assert_eq!(status, StatusCode::CONFLICT);

    let (status, tokens, _) = call(&h.app, "POST", "/v1/auth/magic-link/poll", Some(poll.clone()), None).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(tokens["status"], "approved");
    assert_eq!(tokens["user"]["email"], email);
    let access = tokens["access_token"].as_str().unwrap().to_owned();
    let refresh = tokens["refresh_token"].as_str().unwrap().to_owned();

    let (status, _, _) = call(&h.app, "POST", "/v1/auth/magic-link/poll", Some(poll), None).await;
    assert_eq!(status, StatusCode::CONFLICT);

    let (status, me, _) = call(&h.app, "GET", "/v1/auth/me", None, Some(&access)).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(me["email"], email);

    let (status, rotated, _) =
        call(&h.app, "POST", "/v1/auth/refresh", Some(json!({ "refresh_token": refresh })), None).await;
    assert_eq!(status, StatusCode::OK);
    let (status, _, _) =
        call(&h.app, "POST", "/v1/auth/refresh", Some(json!({ "refresh_token": refresh })), None).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);

    let new_refresh = rotated["refresh_token"].as_str().unwrap();
    let (status, _, _) =
        call(&h.app, "POST", "/v1/auth/logout", Some(json!({ "refresh_token": new_refresh })), None).await;
    assert_eq!(status, StatusCode::NO_CONTENT);
    let (status, _, _) =
        call(&h.app, "POST", "/v1/auth/refresh", Some(json!({ "refresh_token": new_refresh })), None).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn rejects_bad_email_and_missing_token() {
    let Some(h) = harness().await else {
        eprintln!("AUTH_TEST_DATABASE_URL не задан — тест пропущен");
        return;
    };
    let (status, body, _) =
        call(&h.app, "POST", "/v1/auth/magic-link", Some(json!({ "email": "без собаки" })), None).await;
    assert_eq!(status, StatusCode::BAD_REQUEST);
    assert_eq!(body["error"]["code"], "invalid_email");

    let (status, _, _) = call(&h.app, "GET", "/v1/auth/me", None, None).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);

    let (status, _, html) = call(&h.app, "GET", "/v1/auth/verify?token=missing", None, None).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    assert!(html.contains("Вход не выполнен"));
}

#[test]
fn email_normalization() {
    assert_eq!(auth::normalize_email("  Name@Mail.RU "), Some("name@mail.ru".into()));
    assert_eq!(auth::normalize_email("a@b.c"), None);
    assert_eq!(auth::normalize_email("a@@b.ru"), None);
    assert_eq!(auth::normalize_email("@b.ru"), None);
    assert_eq!(auth::normalize_email("a b@c.ru"), None);
    assert_eq!(auth::default_display_name("alexey.smirnov@mail.ru"), "alexey.smirnov");
}
