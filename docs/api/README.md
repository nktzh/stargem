# API

Формат и правила — решение [0008](../decisions/0008-service-interaction.md): REST/JSON, ошибки `{"error":{"code","message"}}`, клиентская аутентификация `Authorization: Bearer <access_token>`, служебная — `X-Service-Key`.

TS-типы, которыми пользуется desktop-клиент: `desktop/src/shared/types.ts`.

Порты по умолчанию: auth — 8081, market — 8082, ai-gateway — 8083. У каждого сервиса есть `GET /health` → `ok`.

## auth (`/v1/auth`)

| Метод и путь | Доступ | Назначение |
| --- | --- | --- |
| `POST /v1/auth/magic-link` | открыт | `{email}` → `{request_id, poll_secret, expires_at, poll_interval_secs}`. Ссылка входа печатается в консоль сервиса. Лимит частоты на адрес → 429. |
| `GET /v1/auth/verify?token=` | браузер | Подтверждает вход, отвечает HTML-страницей. Истёкшая ссылка → 410. |
| `POST /v1/auth/magic-link/poll` | открыт | `{request_id, poll_secret}` → 202 `{status:"pending"}` или 200 `{status:"approved", access_token, refresh_token, token_type, expires_in, user}`. Пара выдаётся один раз. Истёк → 410. |
| `POST /v1/auth/refresh` | открыт | `{refresh_token}` → новая пара; старый refresh-токен отзывается (ротация). |
| `POST /v1/auth/logout` | открыт | `{refresh_token}` → 204, сессия отзывается. |
| `GET /v1/auth/me` | Bearer | Текущий пользователь `{id, email, display_name, created_at}`. |
| `PATCH /v1/auth/me` | Bearer | `{display_name}` → обновлённый пользователь. |

Access-токен — JWT HS256 (`sub` = id пользователя), живёт 15 минут. Refresh-токен — 30 дней, в базе хранится только его sha256.

## market (`/v1/market`)

| Метод и путь | Доступ | Назначение |
| --- | --- | --- |
| `GET /v1/market/labs` | открыт | Лаборатории. |
| `GET /v1/market/models?lab=&q=&agent=true` | открыт | Каталог моделей: `id, name, lab_id, lab, purpose, context_label, context_tokens, price_rub_per_million, is_free, agent_ready`. |
| `GET /v1/market/models/{id}` | открыт | Одна модель. |
| `GET /v1/market/me/balances` | Bearer | Балансы токенов по моделям. Первый вызов открывает счёт и начисляет стартовый бонус. |
| `GET /v1/market/me/operations?limit=` | Bearer | История: покупки, списания агентом, бонусы. |
| `POST /v1/market/purchases` | Bearer | `{model_id, volume_millions}` (1–50) → `{model_id, tokens_added, amount_rub, balance}`. Оплата имитируется. |

Служебные (только `X-Service-Key`):

| Метод и путь | Назначение |
| --- | --- |
| `PUT /internal/v1/models/{id}` | Регистрация или обновление модели агента (вызывает ai-gateway при старте). |
| `GET /internal/v1/balances/{user_id}/{model_id}` | `{tokens, is_free}` — проверка перед запросом к нейросети. |
| `POST /internal/v1/usage` | `{user_id, model_id, tokens, external_id, title?}` → `{charged, balance}`. Идемпотентно по `external_id`; баланс не уходит ниже нуля. |

## ai-gateway (`/v1/ai`)

| Метод и путь | Доступ | Назначение |
| --- | --- | --- |
| `GET /v1/ai/models` | открыт | Модели агента из `config/models.toml`. `available=false` — у провайдера нет ключа. |
| `POST /v1/ai/chat/completions` | Bearer или без входа | Тело в формате OpenAI Chat Completions (`model` — id Stargem, `messages`, `tools`, `stream`). Ответ — тот же формат, при `stream:true` — SSE. Без `Authorization` — гостевой запрос: только бесплатные модели (`AI_ALLOW_GUESTS`), для платной — 401 `sign_in_required`. Неверный токен — 401, а не гость. |
| `GET /v1/ai/me/usage?limit=` | Bearer | Журнал запросов пользователя. |

Особенности чата:

- Перед вызовом провайдера проверяется баланс: пусто → 402 `insufficient_tokens`. Модель без ключа провайдера → 503 `model_unavailable`.
- Временные отказы провайдера (429, 502–504, 529) повторяются до трёх попыток; если провайдер так и не ответил — 502 `upstream_error` с объяснением.
- После ответа токены (`usage.total_tokens`, а если провайдер его не прислал — оценка ≈4 символа на токен) списываются в market.
- В потоке перед `data: [DONE]` добавляется событие `event: stargem` с `{charged, balance}`.
