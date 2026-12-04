# 0008. Взаимодействие сервисов и формат API

Статус: Принято

## Решение

- Внешний API — REST/JSON поверх HTTP. Потоковые ответы чата — Server-Sent Events в формате OpenAI Chat Completions.
- Ошибки — единый формат `{"error": {"code": "...", "message": "..."}}`; `message` на русском.
- Аутентификация клиентов — access-токен JWT HS256 (`Authorization: Bearer`). Его выпускает auth, а market и ai-gateway проверяют подпись локально общим секретом `JWT_SECRET`, без обращения к auth.
- Служебные вызовы между сервисами — HTTP на пути `/internal/v1/...` с заголовком `X-Service-Key` (`SERVICE_API_KEY`). Сейчас так вызывает только ai-gateway → market.
- Брокер сообщений не используется.
- Контракты описываются в [`docs/api/README.md`](../api/README.md); TS-типы клиента — `desktop/src/shared/types.ts`.
