use auth::{AppState, Config, connect, console_link_sender, router};
use stargem_common::{JwtKeys, config, server};

#[tokio::main]
async fn main() {
    config::load_dotenv();
    server::init_tracing();
    let config = Config::from_env();
    let state = AppState {
        db: connect(&config.database_url).await,
        jwt: JwtKeys::from_env(),
        link_sender: console_link_sender(config.magic_link_ttl_minutes),
        config: config.clone(),
    };
    server::serve("auth", router(state), &config.host, config.port).await;
}
