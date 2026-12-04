pub const SLUG_MAX_LEN: usize = 64;

pub fn is_slug(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= SLUG_MAX_LEN
        && value.chars().all(|c| c.is_ascii_alphanumeric() || "-_.".contains(c))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_model_ids() {
        assert!(is_slug("deepseek-v3.1"));
        assert!(is_slug("qwen_2"));
    }

    #[test]
    fn rejects_invalid_ids() {
        assert!(!is_slug(""));
        assert!(!is_slug("модель"));
        assert!(!is_slug("a/b"));
        assert!(!is_slug(&"a".repeat(SLUG_MAX_LEN + 1)));
    }
}
