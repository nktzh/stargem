use market::{AppState, Config, connect, router};
use stargem_common::{JwtKeys, ServiceKey, config, server};

#[tokio::main]
async fn main() {
    config::load_dotenv();
    server::init_tracing();
    let config = Config::from_env();
    let state = AppState {
        db: connect(&config.database_url).await,
        jwt: JwtKeys::from_env(),
        service_key: ServiceKey::from_env(),
        config: config.clone(),
    };
    server::serve("market", router(state), &config.host, config.port).await;
}
