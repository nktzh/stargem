pub const TOKENS_PER_MILLION: i64 = 1_000_000;
pub const VOLUME_MIN: i64 = 1;
pub const VOLUME_MAX: i64 = 50;

pub fn cost_rub(tokens: i64, price_per_million: i64) -> i64 {
    let million = TOKENS_PER_MILLION as i128;
    ((tokens as i128 * price_per_million as i128 + million / 2) / million) as i64
}

pub fn is_valid_volume(volume_millions: i64) -> bool {
    (VOLUME_MIN..=VOLUME_MAX).contains(&volume_millions)
}
