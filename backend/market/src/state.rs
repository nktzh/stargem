use axum::extract::FromRef;
use sea_orm::DatabaseConnection;
use stargem_common::{JwtKeys, ServiceKey};

use crate::config::Config;
use crate::migrations::Migrator;

#[derive(Clone)]
pub struct AppState {
    pub db: DatabaseConnection,
    pub jwt: JwtKeys,
    pub service_key: ServiceKey,
    pub config: Config,
}

impl FromRef<AppState> for JwtKeys {
    fn from_ref(state: &AppState) -> Self {
        state.jwt.clone()
    }
}

impl FromRef<AppState> for ServiceKey {
    fn from_ref(state: &AppState) -> Self {
        state.service_key.clone()
    }
}

pub async fn connect(database_url: &str) -> DatabaseConnection {
    stargem_common::db::connect::<Migrator>("market", database_url).await
}
