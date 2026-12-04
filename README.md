<div align="center">

<img src="desktop/resources/icon.png" width="96" alt="Stargem">

# Stargem

**ИИ-агент для разработки и маркетплейс токенов — в одном приложении.**

Пишите код вместе с агентом и платите только за токены тех моделей, которыми пользуетесь.

![Rust](https://img.shields.io/badge/Rust-axum%20·%20SeaORM-14141F?logo=rust&logoColor=E5E3ED)
![Electron](https://img.shields.io/badge/Electron-React%20·%20Monaco-14141F?logo=electron&logoColor=E5E3ED)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-14141F?logo=postgresql&logoColor=E5E3ED)
![Windows](https://img.shields.io/badge/запуск-START.bat-14141F?logo=windows&logoColor=E5E3ED)

</div>

---

## Что умеет

| | |
| --- | --- |
| 🤖 **ИИ-агент** | Читает и ищет по проекту, предлагает правки с diff «Принять / Отклонить», запускает команды в терминале только после подтверждения, ведёт план задачи |
| 🛒 **Маркетплейс токенов** | Каталог моделей от разных лабораторий, баланс по каждой модели, история операций, стартовый бонус при первом входе |
| 🧑‍💻 **Среда разработки** | Редактор Monaco с вкладками, проводник с поиском (`Ctrl+P`, `Ctrl+Shift+F`), git-статус, встроенный терминал |
| 🔌 **Любые нейросети** | Шлюз к OpenAI-совместимым провайдерам (NVIDIA и др.); новая модель — несколько строк в [`models.toml`](backend/ai-gateway/config/models.toml) |
| 🔐 **Вход без пароля** | Magic link + JWT; или «Продолжить без входа» с бесплатными моделями |

## Запуск за одну команду

Нужны **Docker Desktop**, **Rust**, **Node.js 22+** и **pnpm**. Затем:

```powershell
.\START.bat
```

Скрипт сам создаст `.env` и сгенерирует секреты, поднимет PostgreSQL, соберёт и запустит три сервиса (каждый в своём окне) и откроет desktop-клиент.

> [!IMPORTANT]
> Чтобы агент отвечал, впишите в `.env` ключ `NVIDIA_API_KEY` — бесплатно на [build.nvidia.com](https://build.nvidia.com) → *Get API Key*.

**Вход:** введите почту в клиенте и откройте ссылку из окна «Stargem: auth» — почтовая отправка в демо не подключена.

<details>
<summary>Запуск вручную (любая ОС)</summary>

```bash
cp .env.example .env                 # заполнить JWT_SECRET, SERVICE_API_KEY, NVIDIA_API_KEY
docker compose up -d postgres
cd backend && cargo run -p auth      # и в соседних терминалах: market, ai-gateway
pnpm install && pnpm --dir desktop dev
```

Подробно — [docs/development](docs/development/README.md).
</details>

## Архитектура

```mermaid
flowchart LR
    D["🖥️ Desktop<br/>Electron · React · Monaco"]
    A["auth :8081<br/>magic link, JWT"]
    M["market :8082<br/>каталог, балансы"]
    G["ai-gateway :8083<br/>прокси к моделям"]
    P[("PostgreSQL 17<br/>база на сервис")]
    N["NVIDIA и другие<br/>OpenAI-совместимые API"]

    D -- JWT --> A & M & G
    G -- X-Service-Key --> M
    G -- стриминг --> N
    A & M & G --> P
```

- **Независимые сервисы на Rust** — у каждого свой `Cargo.toml`, `Dockerfile`, база и миграции; разворачиваются по отдельности.
- **JWT проверяется локально** в каждом сервисе, служебные вызовы — по ключу, без брокера.
- **Агент работает в main-процессе Electron**, интерфейс изолирован и общается с ним через IPC.

Подробнее — [docs/architecture](docs/architecture/overview.md) и [архитектурные решения](docs/decisions/README.md).

## Структура

```text
backend/         Rust: auth, market, ai-gateway + crates/common
desktop/         Electron-клиент: редактор, терминал, агент, маркет
frontend/        Сайт-витрина на Next.js
shared/          Общие TS-контракты и типы
infrastructure/  Docker, Nginx
docs/            Архитектура, API, решения, style guide
```

## Тесты

```powershell
cd backend; cargo test               # интеграционные — с *_TEST_DATABASE_URL из .env
pnpm --dir desktop test
pnpm --dir desktop typecheck
```
