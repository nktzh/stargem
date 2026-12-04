# auth

Вход пользователя по magic link и выдача JWT. Порт по умолчанию — 8081, база — `stargem_auth`.

## Как работает вход

1. Клиент: `POST /v1/auth/magic-link {email}` → `request_id`, `poll_secret`.
2. Сервис печатает ссылку входа в свою консоль (блок `MAGIC LINK`). Почта не подключена.
3. Пользователь открывает ссылку → `GET /v1/auth/verify?token=` подтверждает запрос.
4. Клиент опрашивает `POST /v1/auth/magic-link/poll` и получает access JWT (15 мин) и refresh-токен (30 дней, ротация).

Пользователь создаётся при первом входе. Эндпоинты — [`docs/api`](../../docs/api/README.md#auth-v1auth).

## Переменные окружения

Шаблон — [`config/auth.env.example`](config/auth.env.example). Обязательные: `AUTH_DATABASE_URL`, `JWT_SECRET`.

## Команды (из `backend/`)

- `cargo run -p auth`
- `cargo test -p auth` (нужен `AUTH_TEST_DATABASE_URL`)
- Образ: `docker compose build auth`

## Устройство

- `src/entities/` — `users`, `login_requests`, `refresh_sessions`; `migrations/` — схема из сущностей.
- `src/handlers.rs` — эндпоинты, `src/pages.rs` — HTML-страницы подтверждения.
- Отправка ссылки — `LinkSender` в `src/lib.rs`: заменить `console_link_sender`, чтобы подключить почту.
