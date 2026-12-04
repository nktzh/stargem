use axum::extract::FromRef;
use sea_orm::DatabaseConnection;
use stargem_common::JwtKeys;

use crate::config::Config;
use crate::link_sender::LinkSender;
use crate::migrations::Migrator;

#[derive(Clone)]
pub struct AppState {
    pub db: DatabaseConnection,
    pub jwt: JwtKeys,
    pub config: Config,
    pub link_sender: LinkSender,
}

impl FromRef<AppState> for JwtKeys {
    fn from_ref(state: &AppState) -> Self {
        state.jwt.clone()
    }
}

pub async fn connect(database_url: &str) -> DatabaseConnection {
    stargem_common::db::connect::<Migrator>("auth", database_url).await
}
