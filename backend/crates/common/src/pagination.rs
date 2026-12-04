use serde::Deserialize;

pub const DEFAULT_LIMIT: u64 = 50;
pub const MAX_LIMIT: u64 = 200;

#[derive(Debug, Default, Deserialize)]
pub struct LimitQuery {
    pub limit: Option<u64>,
}

impl LimitQuery {
    pub fn value(&self) -> u64 {
        self.limit.unwrap_or(DEFAULT_LIMIT).clamp(1, MAX_LIMIT)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn clamps_to_bounds() {
        assert_eq!(LimitQuery { limit: None }.value(), DEFAULT_LIMIT);
        assert_eq!(LimitQuery { limit: Some(0) }.value(), 1);
        assert_eq!(LimitQuery { limit: Some(1_000) }.value(), MAX_LIMIT);
    }
}
