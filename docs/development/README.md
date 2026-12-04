# Разработка

## Инструменты

| Область | Инструмент | Где настраивается |
| --- | --- | --- |
| JS/TS-пакеты | pnpm workspace | `pnpm-workspace.yaml` |
| JS/TS-задачи | Turborepo | `turbo.json` |
| Rust-сервисы и crates | Cargo workspace | `backend/Cargo.toml` |
| Контейнеры | Docker, `Dockerfile` в каждом сервисе | `backend/<service>/Dockerfile` |
| Локальная координация | Docker Compose | `docker-compose.yml` |

Rust не входит в pnpm workspace и не собирается через Turborepo.

## Первый запуск

На Windows всё ниже делает `START.bat` в корне (`scripts/start.ps1`). Вручную:

1. Скопировать `.env.example` в `.env` в корне и заполнить `JWT_SECRET` (не короче 32 символов), `SERVICE_API_KEY` (не короче 16), `NVIDIA_API_KEY` (build.nvidia.com → Get API Key).
2. PostgreSQL 17: `docker compose up -d postgres`. Скрипт `infrastructure/docker/postgres/init.sql` создаёт базы сервисов и `_test`-базы.
3. Сервисы — в трёх терминалах из `backend/`: `cargo run -p auth`, `cargo run -p market`, `cargo run -p ai-gateway`. Миграции применяются при старте, `.env` ищется вверх по каталогам.
4. Клиент: `pnpm install` в корне, затем `pnpm --dir desktop dev`.
5. Вход: ввести почту в клиенте → открыть ссылку из консоли auth → клиент войдёт сам.

Полный стек в Docker: `docker compose up -d --build`. Образы собираются из `backend/<service>/Dockerfile`; при сборке нужен доступ к crates.io.

## Тестирование

- Backend: `cargo test` из `backend/`. Интеграционные тесты используют `*_TEST_DATABASE_URL`; без них тесты, которым нужна БД, пропускаются. Провайдер и market в тестах ai-gateway подменяются локальными заглушками.
- Desktop: `pnpm --dir desktop test` — встроенный `node:test` ([0006](../decisions/0006-desktop-electron.md)).
- Frontend: библиотека тестирования не выбрана.

## Добавить нейросеть

См. [`backend/ai-gateway/README.md`](../../backend/ai-gateway/README.md).
