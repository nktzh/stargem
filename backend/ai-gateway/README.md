# ai-gateway

Мост между клиентом Stargem и нейросетями. Порт по умолчанию — 8083, база — `stargem_ai` (журнал запросов).

- Отдаёт OpenAI-совместимый `POST /v1/ai/chat/completions` (со стримингом SSE и tool calls) и проксирует его провайдеру.
- Гостевой режим: запрос без `Authorization` пускается только к бесплатным моделям (`AI_ALLOW_GUESTS=false` выключает). В журнале гость записывается с `user_id = 00000000-0000-0000-0000-000000000000`.
- Перед запросом проверяет баланс модели в market, после ответа списывает израсходованные токены.
- При старте регистрирует модели из реестра в market (повторяет попытки, пока market недоступен).

Эндпоинты — [`docs/api`](../../docs/api/README.md#ai-gateway-v1ai).

## Подключить NVIDIA

1. https://build.nvidia.com → любая модель → **Get API Key** (ключ начинается с `nvapi-`).
2. Вписать в корневой `.env`: `NVIDIA_API_KEY=nvapi-...`.
3. Перезапустить ai-gateway. Без ключа модели видны как недоступные, чат отвечает 503.

Прокси: исходящие запросы к провайдерам идут через `HTTPS_PROXY`/`HTTP_PROXY`, а если их нет — через системный прокси Windows/macOS. Временные отказы провайдера (429, 502–504, 529 «overloaded») и сбои соединения повторяются до трёх попыток.

## Добавить нейросеть

Реестр — [`config/models.toml`](config/models.toml):

1. Новый провайдер (любой OpenAI-совместимый API) — секция `[[providers]]`: `id`, `name`, `kind = "openai"`, `base_url`, `api_key_env` — имя переменной с ключом. Сам ключ — только в `.env`.
2. Модель — секция `[[models]]`: `id` (id в Stargem), `provider`, `upstream` (имя у провайдера; для NVIDIA — со страницы модели или из `GET https://integrate.api.nvidia.com/v1/models`), лаборатория, назначение, контекст, цена, `free`, `tools`, `max_tokens`.
3. Перезапустить ai-gateway — модель появится в маркете и в клиенте.

Провайдер с другим протоколом — новый вариант `ProviderKind` в `src/registry.rs` и его обработка в `src/chat.rs`.

## Переменные окружения

Шаблон — [`config/ai-gateway.env.example`](config/ai-gateway.env.example). Обязательные: `AI_DATABASE_URL`, `JWT_SECRET`, `SERVICE_API_KEY`; ключи провайдеров — по `api_key_env` из реестра.

## Команды (из `backend/`)

- `cargo run -p ai-gateway`
- `cargo test -p ai-gateway` (нужен `AI_TEST_DATABASE_URL`; провайдер и market подменяются заглушками)
- Образ: `docker compose build ai-gateway` (кладёт `config/models.toml` в образ, путь — `AI_MODELS_FILE`)
