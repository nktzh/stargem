# Архитектура Stargem

Stargem — платформа, которая соединяет ИИ-агента для разработки с маркетплейсом токенов.

## Части системы

| Часть | Каталог | Стек | Статус |
| --- | --- | --- | --- |
| Веб-сайт | `frontend/` | Next.js, TypeScript, Tailwind CSS | Сайт-витрина без входа и покупок |
| Desktop-клиент | `desktop/` | Electron, React, Monaco, xterm.js ([0006](../decisions/0006-desktop-electron.md)) | Вход, редактор, терминал, агент, маркет |
| Backend | `backend/` | Rust, axum, SeaORM, PostgreSQL 17 ([0007](../decisions/0007-seaorm-postgres17.md)) | Три сервиса |
| Общие JS/TS-пакеты | `shared/` | TypeScript | Заготовка |
| Инфраструктура | `infrastructure/` | Docker, Nginx | `docker/postgres/init.sql` |

## Backend-сервисы

```text
desktop ──Bearer JWT──▶ auth        (8081)  вход по magic link, выдача JWT    → БД stargem_auth
        ──Bearer JWT──▶ market      (8082)  каталог, балансы, покупки        → БД stargem_market
        ──Bearer JWT──▶ ai-gateway  (8083)  мост к нейросетям (NVIDIA и др.) → БД stargem_ai
                              │
                              ├─X-Service-Key─▶ market /internal/v1/*  (регистрация моделей, баланс, списание)
                              └─HTTPS─────────▶ провайдер (integrate.api.nvidia.com/v1)
```

- **auth** — magic link: ссылка входа выводится в консоль сервиса (почта не подключена). Выдаёт access JWT (HS256) и ротируемый refresh-токен.
- **market** — каталог моделей, которые регистрирует ai-gateway, счета и балансы токенов по моделям, история операций. Покупка имитируется.
- **ai-gateway** — реестр провайдеров и моделей (`config/models.toml`), OpenAI-совместимый прокси со стримингом, проверка баланса и списание токенов в market.
- Общий Rust-код — crate `backend/crates/common` (конфигурация, ошибки, JWT, служебный ключ, запуск сервера). Бизнес-логики сервисов там нет.
- Сервисы проверяют JWT сами, общим `JWT_SECRET` ([0008](../decisions/0008-service-interaction.md)). Брокера сообщений нет.

## Desktop-клиент

- main-процесс: сессия (refresh-токен в `safeStorage`), HTTP-вызовы сервисов, файловая система проекта, node-pty, цикл агента.
- Агент вызывает ai-gateway с инструментами `list_dir, find_files, read_file, search, edit_file, write_file, run_command, update_plan`. Правки файлов и команды выполняются только после подтверждения пользователем (diff «Принять / Отклонить»).
- renderer: React без доступа к Node.js, общение через `window.stargem` (IPC).

## Принципы

- Интерфейс только на русском ([0005](../decisions/0005-interface-language-russian.md)).
- Каждый backend-сервис самостоятелен: собственные `Cargo.toml`, `Dockerfile`, `config/`, `tests/`, `README.md`, `CLAUDE.md`; собирается и разворачивается отдельно.
- Code-first: схема выводится из сущностей SeaORM, изменения — миграциями сервиса, применяются при старте.
- Конфигурация — переменные окружения (шаблоны `.env.example`, `backend/<service>/config/*.env.example`). Секреты в репозиторий не попадают.

## Production-развёртывание frontend

```text
клиент → Nginx (reverse proxy) → запущенный сервер Next.js
```

Static export не используется. Заготовка конфигурации: [`infrastructure/nginx/`](../../infrastructure/nginx/README.md).
