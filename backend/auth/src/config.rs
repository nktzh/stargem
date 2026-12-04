use stargem_common::config::{or_default, required};

#[derive(Clone, Debug)]
pub struct Config {
    pub host: String,
    pub port: u16,
    pub database_url: String,
    pub public_url: String,
    pub access_ttl_secs: i64,
    pub refresh_ttl_days: i64,
    pub magic_link_ttl_minutes: i64,
}

impl Config {
    pub fn from_env() -> Self {
        Self {
            host: or_default("AUTH_HOST", "0.0.0.0".to_owned()),
            port: or_default("AUTH_PORT", 8081),
            database_url: required("AUTH_DATABASE_URL"),
            public_url: or_default("AUTH_PUBLIC_URL", "http://localhost:8081".to_owned())
                .trim_end_matches('/')
                .to_owned(),
            access_ttl_secs: or_default("ACCESS_TOKEN_TTL_SECS", 900),
            refresh_ttl_days: or_default("REFRESH_TOKEN_TTL_DAYS", 30),
            magic_link_ttl_minutes: or_default("MAGIC_LINK_TTL_MINUTES", 15),
        }
    }
}
