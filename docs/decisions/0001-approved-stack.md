# 0001. Утверждённый стек и инструменты монорепозитория

Статус: Принято

## Решение

**Frontend**

- Next.js, TypeScript, Tailwind CSS.
- Тестирование обязательно; библиотека выбирается отдельным решением.
- В production Nginx работает как reverse proxy к запущенному серверу Next.js. Static export не используется.

**Backend**

- Rust, ORM-модельная разработка, code-first. Изменения схемы — миграциями.
- СУБД — PostgreSQL (детали в [0002](0002-postgresql-and-orm.md)).
- Каждый реальный сервис: собственные `Dockerfile`, конфигурация, тесты, `Cargo.toml`; независимая сборка и развёртывание на отдельном сервере.

**Desktop**

- Каталог `desktop/` сохраняется. Стек не выбран; Tauri, Electron, React и другие технологии не добавляются без отдельного решения.

**Монорепозиторий**

- pnpm workspace — только frontend и общие JS/TS-пакеты.
- Turborepo — только JS/TS-задачи.
- Cargo workspace (`backend/Cargo.toml`) — Rust-сервисы и общие Rust crates.
- Docker Compose — локальная координация после появления реальных сервисов.
