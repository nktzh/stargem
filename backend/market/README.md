# market

Маркетплейс токенов: каталог моделей, счета, балансы по моделям, покупки и история операций. Порт по умолчанию — 8082, база — `stargem_market`.

- Каталог содержит только модели, которые регистрирует ai-gateway. Демо-витрина (`src/demo.rs`, миграция `m20261202_000002_demo_catalog`) удалена миграцией `m20261203_000003_remove_demo_catalog`.
- Модели агента регистрирует ai-gateway при старте (`PUT /internal/v1/models/{id}`).
- При первом обращении пользователя открывается счёт: стартовый бонус `MARKET_WELCOME_BONUS_TOKENS` на каждую платную модель агента.
- Покупка имитируется — платёжный провайдер не подключён.
- Списание (`POST /internal/v1/usage`) идемпотентно по `external_id` и не уводит баланс ниже нуля.

Эндпоинты — [`docs/api`](../../docs/api/README.md#market-v1market).

## Переменные окружения

Шаблон — [`config/market.env.example`](config/market.env.example). Обязательные: `MARKET_DATABASE_URL`, `JWT_SECRET`, `SERVICE_API_KEY`.

## Команды (из `backend/`)

- `cargo run -p market`
- `cargo test -p market` (нужен `MARKET_TEST_DATABASE_URL`)
- Образ: `docker compose build market`
