use axum::Router;
use axum::body::Body;
use axum::http::{Request, StatusCode, header};
use http_body_util::BodyExt;
use market::{AppState, Config, connect, router};
use serde_json::{Value, json};
use stargem_common::{JwtKeys, ServiceKey};
use tower::ServiceExt;
use uuid::Uuid;

const SECRET: &str = "integration-test-secret-integration-test";
const SERVICE_KEY: &str = "service-key-for-tests";
const BONUS: i64 = 1_000_000;

async fn app() -> Option<Router> {
    stargem_common::config::load_dotenv();
    let url = stargem_common::config::optional("MARKET_TEST_DATABASE_URL")?;
    let db = {
        static MIGRATE: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());
        let _guard = MIGRATE.lock().await;
        connect(&url).await
    };
    Some(router(AppState {
        db,
        jwt: JwtKeys::new(SECRET),
        service_key: ServiceKey(SERVICE_KEY.into()),
        config: Config { host: "127.0.0.1".into(), port: 0, database_url: url, welcome_bonus_tokens: BONUS },
    }))
}

enum Caller<'a> {
    Anon,
    User(&'a str),
    Service,
}

async fn call(app: &Router, method: &str, uri: &str, body: Option<Value>, who: Caller<'_>) -> (StatusCode, Value) {
    let mut req = Request::builder().method(method).uri(uri);
    match who {
        Caller::Anon => {}
        Caller::User(t) => req = req.header(header::AUTHORIZATION, format!("Bearer {t}")),
        Caller::Service => req = req.header("x-service-key", SERVICE_KEY),
    }
    let req = match body {
        Some(b) => req.header(header::CONTENT_TYPE, "application/json").body(Body::from(b.to_string())),
        None => req.body(Body::empty()),
    }
    .unwrap();
    let res = app.clone().oneshot(req).await.unwrap();
    let status = res.status();
    let bytes = res.into_body().collect().await.unwrap().to_bytes();
    (status, serde_json::from_slice(&bytes).unwrap_or(Value::Null))
}

fn token(user: Uuid) -> String {
    JwtKeys::new(SECRET).issue(user, "test@example.com", 60)
}

fn balance_of(body: &Value, model: &str) -> i64 {
    body["balances"]
        .as_array()
        .unwrap()
        .iter()
        .find(|b| b["model_id"] == model)
        .map_or(0, |b| b["tokens"].as_i64().unwrap())
}

#[tokio::test]
async fn catalog_has_no_demo_models() {
    let Some(app) = app().await else {
        return eprintln!("MARKET_TEST_DATABASE_URL не задан — тест пропущен");
    };
    let (status, models) = call(&app, "GET", "/v1/market/models", None, Caller::Anon).await;
    assert_eq!(status, StatusCode::OK);
    let models = models.as_array().unwrap();
    for demo in market::demo::MODELS {
        assert!(
            models.iter().all(|m| m["id"] != demo.id || m["agent_ready"] == true),
            "демо-модель {} осталась",
            demo.id
        );
    }
    assert!(models.iter().all(|m| m["agent_ready"] == true), "в каталоге только модели агента");

    let (_, labs) = call(&app, "GET", "/v1/market/labs", None, Caller::Anon).await;
    assert!(labs.as_array().unwrap().iter().all(|l| l["id"] != "l1"));
}

#[tokio::test]
async fn account_purchase_and_usage() {
    let Some(app) = app().await else {
        return eprintln!("MARKET_TEST_DATABASE_URL не задан — тест пропущен");
    };
    let model_id = format!("test-{}", &Uuid::new_v4().simple().to_string()[..8]);

    let reg = json!({
        "name": "Тестовая", "lab_id": "test-lab", "lab_name": "Тест", "purpose": "Проверка",
        "context_label": "128 тыс.", "context_tokens": 128000, "price_rub_per_million": 300, "is_free": false
    });
    let (status, _) =
        call(&app, "PUT", &format!("/internal/v1/models/{model_id}"), Some(reg.clone()), Caller::Anon).await;
    assert_eq!(status, StatusCode::FORBIDDEN, "без служебного ключа нельзя");
    let (status, m) = call(&app, "PUT", &format!("/internal/v1/models/{model_id}"), Some(reg), Caller::Service).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(m["agent_ready"], true);

    let user = Uuid::new_v4();
    let t = token(user);
    let (status, _) = call(&app, "GET", "/v1/market/me/balances", None, Caller::Anon).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
    let (status, bal) = call(&app, "GET", "/v1/market/me/balances", None, Caller::User(&t)).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(balance_of(&bal, &model_id), BONUS);
    assert_eq!(balance_of(&bal, "vega"), 0);

    let (status, _) = call(
        &app,
        "POST",
        "/v1/market/purchases",
        Some(json!({ "model_id": model_id, "volume_millions": 0 })),
        Caller::User(&t),
    )
    .await;
    assert_eq!(status, StatusCode::BAD_REQUEST);
    let (status, p) = call(
        &app,
        "POST",
        "/v1/market/purchases",
        Some(json!({ "model_id": model_id, "volume_millions": 2 })),
        Caller::User(&t),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(p["amount_rub"], 600);
    assert_eq!(p["balance"], BONUS + 2_000_000);

    let usage = json!({ "user_id": user, "model_id": model_id, "tokens": 1500, "external_id": format!("req-{user}") });
    let (_, u1) = call(&app, "POST", "/internal/v1/usage", Some(usage.clone()), Caller::Service).await;
    assert_eq!(u1["charged"], 1500);
    let (_, u2) = call(&app, "POST", "/internal/v1/usage", Some(usage), Caller::Service).await;
    assert_eq!(u2["duplicate"], true);
    let (_, b) = call(&app, "GET", &format!("/internal/v1/balances/{user}/{model_id}"), None, Caller::Service).await;
    assert_eq!(b["tokens"], BONUS + 2_000_000 - 1500);

    let big =
        json!({ "user_id": user, "model_id": model_id, "tokens": 999_999_999, "external_id": format!("big-{user}") });
    let (_, u3) = call(&app, "POST", "/internal/v1/usage", Some(big), Caller::Service).await;
    assert_eq!(u3["balance"], 0);

    let (_, ops) = call(&app, "GET", "/v1/market/me/operations", None, Caller::User(&t)).await;
    let kinds: Vec<&str> = ops.as_array().unwrap().iter().map(|o| o["kind"].as_str().unwrap()).collect();
    assert!(kinds.contains(&"purchase") && kinds.contains(&"spend") && kinds.contains(&"bonus"));
}

#[test]
fn rub_cost_rounding() {
    assert_eq!(market::cost_rub(1_000_000, 450), 450);
    assert_eq!(market::cost_rub(1_500, 300), 0);
    assert_eq!(market::cost_rub(2_400_000, 450), 1080);
}
