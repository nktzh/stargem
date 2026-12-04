const EMAIL_MAX_LEN: usize = 254;

pub fn normalize_email(raw: &str) -> Option<String> {
    let email = raw.trim().to_lowercase();
    if email.len() > EMAIL_MAX_LEN || email.chars().any(char::is_whitespace) {
        return None;
    }
    let (local, domain) = email.split_once('@')?;
    if local.is_empty() || domain.contains('@') {
        return None;
    }
    let (name, zone) = domain.rsplit_once('.')?;
    if name.is_empty() || zone.chars().count() < 2 {
        return None;
    }
    Some(email)
}

pub fn default_display_name(email: &str) -> String {
    email.split('@').next().unwrap_or(email).to_owned()
}
