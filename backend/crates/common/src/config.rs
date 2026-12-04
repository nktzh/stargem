use std::str::FromStr;

pub fn load_dotenv() {
    let _ = dotenvy::dotenv();
}

pub fn required(name: &str) -> String {
    match std::env::var(name) {
        Ok(v) if !v.trim().is_empty() => v,
        _ => panic!("Не задана обязательная переменная окружения {name}. См. .env.example."),
    }
}

pub fn or_default<T: FromStr>(name: &str, default: T) -> T {
    match std::env::var(name) {
        Ok(v) if !v.trim().is_empty() => {
            v.trim().parse().unwrap_or_else(|_| panic!("Переменная окружения {name} имеет неверный формат: {v}"))
        }
        _ => default,
    }
}

pub fn optional(name: &str) -> Option<String> {
    std::env::var(name).ok().filter(|v| !v.trim().is_empty())
}
