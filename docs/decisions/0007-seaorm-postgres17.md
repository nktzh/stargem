# 0007. SeaORM, PostgreSQL 17, база на сервис

Статус: Принято. Закрывает открытые пункты [0002](0002-postgresql-and-orm.md).

## Решение

- ORM — SeaORM 2, миграции — `sea-orm-migration` 2. Сущности на Rust — источник схемы (code-first): первая миграция сервиса строит таблицы из сущностей (`Schema::create_table_from_entity`), последующие изменения — отдельными миграциями.
- Миграции лежат в `backend/<service>/migrations/` и применяются автоматически при старте сервиса.
- PostgreSQL 17 (`postgres:17` в `docker-compose.yml`).
- У каждого сервиса собственная база: `stargem_auth`, `stargem_market`, `stargem_ai` (+ `_test` для интеграционных тестов). Сервисы не читают чужие базы.
- Подключение — одна переменная `<SERVICE>_DATABASE_URL` в формате `postgres://user:password@host:port/db`.
