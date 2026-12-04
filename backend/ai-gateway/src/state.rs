use std::sync::Arc;

use axum::extract::FromRef;
use sea_orm::DatabaseConnection;
use stargem_common::JwtKeys;

use crate::market_client::MarketClient;
use crate::migrations::Migrator;
use crate::registry::Registry;

#[derive(Clone)]
pub struct AppState {
    pub db: DatabaseConnection,
    pub jwt: JwtKeys,
    pub registry: Arc<Registry>,
    pub market: MarketClient,
    pub http: reqwest::Client,
    pub allow_guests: bool,
}

impl FromRef<AppState> for JwtKeys {
    fn from_ref(state: &AppState) -> Self {
        state.jwt.clone()
    }
}

pub async fn connect(database_url: &str) -> DatabaseConnection {
    stargem_common::db::connect::<Migrator>("ai-gateway", database_url).await
}
