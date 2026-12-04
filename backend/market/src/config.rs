use stargem_common::config::{or_default, required};

#[derive(Clone, Debug)]
pub struct Config {
    pub host: String,
    pub port: u16,
    pub database_url: String,
    pub welcome_bonus_tokens: i64,
}

impl Config {
    pub fn from_env() -> Self {
        Self {
            host: or_default("MARKET_HOST", "0.0.0.0".to_owned()),
            port: or_default("MARKET_PORT", 8082),
            database_url: required("MARKET_DATABASE_URL"),
            welcome_bonus_tokens: or_default("MARKET_WELCOME_BONUS_TOKENS", 1_000_000),
        }
    }
}
