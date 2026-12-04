use std::sync::Arc;

use ai_gateway::market_client::{MarketClient, spawn_registration};
use ai_gateway::registry::Registry;
use ai_gateway::{AppState, Config, connect, router, upstream_client};
use stargem_common::{JwtKeys, config, server};

#[tokio::main]
async fn main() {
    config::load_dotenv();
    server::init_tracing();
    let config = Config::from_env();

    let registry = Registry::load(&config.models_file, |name| std::env::var(name).ok())
        .unwrap_or_else(|e| panic!("ai-gateway: реестр моделей: {e}"));
    log_registry(&registry);

    let market = MarketClient::new(&config.market_url, &config::required("SERVICE_API_KEY"));
    spawn_registration(market.clone(), registry.models.clone());

    let state = AppState {
        db: connect(&config.database_url).await,
        jwt: JwtKeys::from_env(),
        registry: Arc::new(registry),
        market,
        http: upstream_client(),
        allow_guests: config.allow_guests,
    };
    server::serve("ai-gateway", router(state), &config.host, config.port).await;
}

fn log_registry(registry: &Registry) {
    for model in &registry.models {
        let available = registry.is_available(model);
        tracing::info!(model = %model.id, upstream = %model.upstream, available, "модель");
    }
    for provider in registry.providers.values().filter(|p| p.api_key.is_none()) {
        tracing::warn!(
            "провайдер {}: не задан {} — его модели недоступны",
            provider.config.name,
            provider.config.api_key_env
        );
    }
}
