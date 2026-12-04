use std::sync::{Arc, Mutex};

use ai_gateway::market_client::MarketClient;
use ai_gateway::registry::{Registry, RegistryFile};
use ai_gateway::{AppState, connect, router, upstream_client};
use axum::body::Body;
use axum::extract::{Path, State};
use axum::http::{HeaderMap, Request, StatusCode, header};
use axum::response::IntoResponse;
use axum::routing::{get, post};
use axum::{Json, Router};
use http_body_util::BodyExt;
use serde_json::{Value, json};
use stargem_common::JwtKeys;
use tower::ServiceExt;
use uuid::Uuid;

const SECRET: &str = "integration-test-secret-integration-test";
const KEY: &str = "nvapi-test";

#[derive(Default)]
struct Recorded {
    upstream_bodies: Vec<Value>,
    charges: Vec<Value>,
    overloaded: u32,
    attempts: u32,
}

type Rec = Arc<Mutex<Recorded>>;

async fn spawn(app: Router) -> String {
    let l = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = l.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(l, app).await.unwrap() });
    format!("http://{addr}")
}

async fn fake_provider(rec: Rec) -> String {
    async fn handler(State(rec): State<Rec>, headers: HeaderMap, Json(body): Json<Value>) -> axum::response::Response {
        if headers.get(header::AUTHORIZATION).and_then(|v| v.to_str().ok()) != Some(&format!("Bearer {KEY}")) {
            return (StatusCode::UNAUTHORIZED, Json(json!({"error": {"message": "bad key"}}))).into_response();
        }
        {
            let mut r = rec.lock().unwrap();
            r.attempts += 1;
            if r.overloaded > 0 {
                r.overloaded -= 1;
                return (StatusCode::SERVICE_UNAVAILABLE, Json(json!({"detail": "Service temporarily overloaded"})))
                    .into_response();
            }
            r.upstream_bodies.push(body.clone());
        }
        if body["stream"] == true {
            let sse = [
                r#"data: {"choices":[{"index":0,"delta":{"role":"assistant","content":"При"}}]}"#,
                r#"data: {"choices":[{"index":0,"delta":{"content":"вет"}}]}"#,
                r#"data: {"choices":[],"usage":{"prompt_tokens":40,"completion_tokens":2,"total_tokens":42}}"#,
                "data: [DONE]",
            ]
            .join("\n\n")
                + "\n\n";
            ([(header::CONTENT_TYPE, "text/event-stream")], sse).into_response()
        } else {
            Json(json!({
                "id": "x", "model": body["model"],
                "choices": [{"index": 0, "message": {"role": "assistant", "content": "Готово"}, "finish_reason": "stop"}],
                "usage": {"prompt_tokens": 100, "completion_tokens": 20, "total_tokens": 120}
            }))
            .into_response()
        }
    }
    spawn(Router::new().route("/v1/chat/completions", post(handler)).with_state(rec)).await
}

async fn fake_market(rec: Rec, balance: i64) -> String {
    let rec2 = rec.clone();
    spawn(
        Router::new()
            .route(
                "/internal/v1/balances/{user}/{model}",
                get(move |Path((_u, _m)): Path<(Uuid, String)>| async move {
                    Json(json!({"tokens": balance, "is_free": false}))
                }),
            )
            .route(
                "/internal/v1/usage",
                post(move |Json(b): Json<Value>| {
                    let rec = rec2.clone();
                    async move {
                        let t = b["tokens"].as_i64().unwrap();
                        rec.lock().unwrap().charges.push(b);
                        Json(json!({"charged": t, "balance": balance - t, "duplicate": false}))
                    }
                }),
            ),
    )
    .await
}

fn registry(provider_url: &str, with_key: bool) -> Registry {
    let file: RegistryFile = toml::from_str(&format!(
        r#"
        [[providers]]
        id = "fake"
        name = "Fake"
        kind = "openai"
        base_url = "{provider_url}/v1"
        api_key_env = "FAKE_KEY"

        [[models]]
        id = "paid"
        name = "Платная"
        provider = "fake"
        upstream = "vendor/paid-model"
        lab_id = "fake"
        lab_name = "Fake"
        purpose = "тест"
        context_tokens = 128000
        price_rub_per_million = 500
        tools = true

        [[models]]
        id = "free"
        name = "Бесплатная"
        provider = "fake"
        upstream = "vendor/free-model"
        lab_id = "fake"
        lab_name = "Fake"
        purpose = "тест"
        context_tokens = 32000
        free = true
        "#
    ))
    .unwrap();
    Registry::from_file(file, |_| with_key.then(|| KEY.to_owned())).unwrap()
}

async fn gateway(balance: i64, with_key: bool) -> Option<(Router, Rec)> {
    stargem_common::config::load_dotenv();
    let url = stargem_common::config::optional("AI_TEST_DATABASE_URL")?;
    let db = {
        static MIGRATE: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());
        let _guard = MIGRATE.lock().await;
        connect(&url).await
    };
    let rec: Rec = Arc::default();
    let provider = fake_provider(rec.clone()).await;
    let market = fake_market(rec.clone(), balance).await;
    let app = router(AppState {
        db,
        jwt: JwtKeys::new(SECRET),
        registry: Arc::new(registry(&provider, with_key)),
        market: MarketClient::new(&market, "svc"),
        http: upstream_client(),
        allow_guests: true,
    });
    Some((app, rec))
}

async fn post_chat(app: &Router, body: Value) -> (StatusCode, String) {
    let token = JwtKeys::new(SECRET).issue(Uuid::new_v4(), "t@example.com", 60);
    post_chat_with(app, body, Some(format!("Bearer {token}"))).await
}

async fn post_chat_with(app: &Router, body: Value, authorization: Option<String>) -> (StatusCode, String) {
    let mut req = Request::builder().method("POST").uri("/v1/ai/chat/completions");
    if let Some(a) = authorization {
        req = req.header(header::AUTHORIZATION, a);
    }
    let req = req.header(header::CONTENT_TYPE, "application/json").body(Body::from(body.to_string())).unwrap();
    let res = app.clone().oneshot(req).await.unwrap();
    let status = res.status();
    let bytes = res.into_body().collect().await.unwrap().to_bytes();
    (status, String::from_utf8_lossy(&bytes).to_string())
}

fn msgs() -> Value {
    json!([{ "role": "user", "content": "Привет" }])
}

macro_rules! need_db {
    ($e:expr) => {
        match $e {
            Some(v) => v,
            None => return eprintln!("AI_TEST_DATABASE_URL не задан — тест пропущен"),
        }
    };
}

#[tokio::test]
async fn non_stream_paid_is_proxied_and_charged() {
    let (app, rec) = need_db!(gateway(10_000, true).await);
    let (status, text) = post_chat(&app, json!({ "model": "paid", "messages": msgs() })).await;
    assert_eq!(status, StatusCode::OK, "{text}");
    let v: Value = serde_json::from_str(&text).unwrap();
    assert_eq!(v["model"], "paid");
    assert_eq!(v["choices"][0]["message"]["content"], "Готово");
    assert_eq!(v["stargem"]["charged"], 120);

    let r = rec.lock().unwrap();
    assert_eq!(r.upstream_bodies[0]["model"], "vendor/paid-model", "подставлено имя модели у провайдера");
    assert_eq!(r.charges[0]["tokens"], 120);
    assert_eq!(r.charges[0]["model_id"], "paid");
}

#[tokio::test]
async fn stream_forwards_chunks_and_appends_summary() {
    let (app, rec) = need_db!(gateway(10_000, true).await);
    let (status, text) = post_chat(&app, json!({ "model": "paid", "messages": msgs(), "stream": true })).await;
    assert_eq!(status, StatusCode::OK);
    assert!(text.contains(r#""content":"При""#));
    let summary_at = text.find("event: stargem").expect("итог списания");
    let done_at = text.rfind("data: [DONE]").expect("[DONE]");
    assert!(summary_at < done_at);
    assert_eq!(text.matches("[DONE]").count(), 1);
    assert!(text.contains(r#""charged":42"#));

    let r = rec.lock().unwrap();
    assert_eq!(r.upstream_bodies[0]["stream_options"]["include_usage"], true);
    assert_eq!(r.charges[0]["tokens"], 42);
}

#[tokio::test]
async fn empty_balance_is_rejected_but_free_model_works() {
    let (app, rec) = need_db!(gateway(0, true).await);
    let (status, text) = post_chat(&app, json!({ "model": "paid", "messages": msgs() })).await;
    assert_eq!(status, StatusCode::PAYMENT_REQUIRED, "{text}");
    assert!(text.contains("insufficient_tokens"));

    let (status, _) = post_chat(&app, json!({ "model": "free", "messages": msgs() })).await;
    assert_eq!(status, StatusCode::OK);
    let r = rec.lock().unwrap();
    assert!(r.charges.is_empty(), "бесплатная модель не списывает токены");
}

#[tokio::test]
async fn missing_key_and_unsupported_tools() {
    let (app, _) = need_db!(gateway(10_000, false).await);
    let (status, text) = post_chat(&app, json!({ "model": "paid", "messages": msgs() })).await;
    assert_eq!(status, StatusCode::SERVICE_UNAVAILABLE);
    assert!(text.contains("FAKE_KEY"));

    let (app, _) = need_db!(gateway(10_000, true).await);
    let tools = json!([{ "type": "function", "function": { "name": "f", "parameters": {} } }]);
    let (status, _) = post_chat(&app, json!({ "model": "free", "messages": msgs(), "tools": tools })).await;
    assert_eq!(status, StatusCode::BAD_REQUEST);
    let (status, _) = post_chat(&app, json!({ "model": "nope", "messages": msgs() })).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
}

#[test]
fn bundled_registry_is_valid() {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/config/models.toml");
    let reg = Registry::load(path, |_| None).unwrap();
    assert!(reg.models.len() >= 3);
    assert!(reg.models.iter().all(|m| m.provider == "nvidia"));
    assert!(reg.models.iter().all(|m| !reg.is_available(m)), "без ключа модели недоступны");
}

#[test]
fn usage_estimate_and_labels() {
    use ai_gateway::chat::{Usage, generated_chars};
    assert_eq!(Usage::estimate(8, 4).total, 3);
    let chunk =
        json!({"choices":[{"delta":{"content":"abcd","tool_calls":[{"function":{"name":"ab","arguments":"{}"}}]}}]});
    assert_eq!(generated_chars(&chunk), 8);
    let reg = registry("http://x", true);
    assert_eq!(reg.model("paid").unwrap().context_label(), "128 тыс.");
}

#[tokio::test]
async fn transient_overload_is_retried() {
    let (app, rec) = need_db!(gateway(10_000, true).await);
    rec.lock().unwrap().overloaded = 1;
    let (status, text) = post_chat(&app, json!({ "model": "paid", "messages": msgs() })).await;
    assert_eq!(status, StatusCode::OK, "{text}");
    assert_eq!(rec.lock().unwrap().attempts, 2, "одна повторная попытка после 503");

    rec.lock().unwrap().overloaded = 10;
    let (status, text) = post_chat(&app, json!({ "model": "paid", "messages": msgs() })).await;
    assert_eq!(status, StatusCode::BAD_GATEWAY);
    assert!(text.contains("перегружен"), "{text}");
    assert_eq!(rec.lock().unwrap().attempts, 5, "всего три попытки на запрос");
}

#[tokio::test]
async fn guest_gets_free_models_only() {
    let (app, rec) = need_db!(gateway(10_000, true).await);
    let (status, text) = post_chat_with(&app, json!({ "model": "free", "messages": msgs() }), None).await;
    assert_eq!(status, StatusCode::OK, "{text}");

    let (status, text) = post_chat_with(&app, json!({ "model": "paid", "messages": msgs() }), None).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
    assert!(text.contains("sign_in_required"), "{text}");

    let (status, _) =
        post_chat_with(&app, json!({ "model": "free", "messages": msgs() }), Some("Bearer broken".into())).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);

    let r = rec.lock().unwrap();
    assert!(r.charges.is_empty(), "гость ничего не списывает");
}
