use std::collections::HashMap;

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Deserialize)]
pub struct RegistryFile {
    #[serde(default)]
    pub providers: Vec<ProviderConfig>,
    #[serde(default)]
    pub models: Vec<ModelConfig>,
}

#[derive(Debug, Clone, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum ProviderKind {
    Openai,
}

#[derive(Debug, Clone, Deserialize)]
pub struct ProviderConfig {
    pub id: String,
    pub name: String,
    pub kind: ProviderKind,
    pub base_url: String,
    pub api_key_env: String,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct ModelConfig {
    pub id: String,
    pub name: String,
    pub provider: String,
    pub upstream: String,
    pub lab_id: String,
    pub lab_name: String,
    pub purpose: String,
    pub context_tokens: i64,
    #[serde(default)]
    pub price_rub_per_million: i64,
    #[serde(default)]
    pub free: bool,
    #[serde(default)]
    pub tools: bool,
    pub max_tokens: Option<u32>,
}

impl ModelConfig {
    pub fn context_label(&self) -> String {
        let n = self.context_tokens;
        if n >= 1_000_000 && n % 1_000_000 == 0 {
            format!("{} млн", n / 1_000_000)
        } else if n >= 1_000_000 {
            format!("{:.1} млн", n as f64 / 1e6).replace('.', ",")
        } else {
            format!("{} тыс.", n / 1000)
        }
    }
}

#[derive(Debug, Clone)]
pub struct Provider {
    pub config: ProviderConfig,
    pub api_key: Option<String>,
}

#[derive(Debug, Clone)]
pub struct Registry {
    pub providers: HashMap<String, Provider>,
    pub models: Vec<ModelConfig>,
}

#[derive(Debug, thiserror::Error)]
pub enum RegistryError {
    #[error("не удалось прочитать {0}: {1}")]
    Read(String, std::io::Error),
    #[error("ошибка в {0}: {1}")]
    Parse(String, toml::de::Error),
    #[error("{0}")]
    Invalid(String),
}

impl Registry {
    pub fn load(path: &str, env: impl Fn(&str) -> Option<String>) -> Result<Self, RegistryError> {
        let text = std::fs::read_to_string(path).map_err(|e| RegistryError::Read(path.into(), e))?;
        let file: RegistryFile = toml::from_str(&text).map_err(|e| RegistryError::Parse(path.into(), e))?;
        Self::from_file(file, env)
    }

    pub fn from_file(file: RegistryFile, env: impl Fn(&str) -> Option<String>) -> Result<Self, RegistryError> {
        let mut providers = HashMap::new();
        for p in file.providers {
            let api_key = env(&p.api_key_env).filter(|k| !k.trim().is_empty());
            if providers.insert(p.id.clone(), Provider { config: p.clone(), api_key }).is_some() {
                return Err(RegistryError::Invalid(format!("провайдер {} описан дважды", p.id)));
            }
        }
        let mut seen = std::collections::HashSet::new();
        for m in &file.models {
            if !providers.contains_key(&m.provider) {
                return Err(RegistryError::Invalid(format!("у модели {} неизвестный провайдер {}", m.id, m.provider)));
            }
            if !seen.insert(m.id.clone()) {
                return Err(RegistryError::Invalid(format!("модель {} описана дважды", m.id)));
            }
            if !stargem_common::validation::is_slug(&m.id) {
                return Err(RegistryError::Invalid(format!("недопустимый id модели: {:?}", m.id)));
            }
        }
        Ok(Self { providers, models: file.models })
    }

    pub fn model(&self, id: &str) -> Option<&ModelConfig> {
        self.models.iter().find(|m| m.id == id)
    }

    pub fn provider_for(&self, model: &ModelConfig) -> &Provider {
        &self.providers[&model.provider]
    }

    pub fn is_available(&self, model: &ModelConfig) -> bool {
        self.provider_for(model).api_key.is_some()
    }
}
