use stargem_common::config::{optional, or_default, required};

#[derive(Clone, Debug)]
pub struct Config {
    pub host: String,
    pub port: u16,
    pub database_url: String,
    pub market_url: String,
    pub models_file: String,
    pub allow_guests: bool,
}

impl Config {
    pub fn from_env() -> Self {
        Self {
            host: or_default("AI_HOST", "0.0.0.0".to_owned()),
            port: or_default("AI_PORT", 8083),
            database_url: required("AI_DATABASE_URL"),
            market_url: or_default("AI_MARKET_URL", "http://localhost:8082".to_owned()),
            models_file: optional("AI_MODELS_FILE").unwrap_or_else(default_models_file),
            allow_guests: or_default("AI_ALLOW_GUESTS", true),
        }
    }
}

fn default_models_file() -> String {
    let candidates = [
        "config/models.toml",
        "ai-gateway/config/models.toml",
        "backend/ai-gateway/config/models.toml",
        concat!(env!("CARGO_MANIFEST_DIR"), "/config/models.toml"),
    ];
    candidates.iter().find(|p| std::path::Path::new(p).is_file()).unwrap_or(&candidates[0]).to_string()
}
