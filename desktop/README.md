# desktop

Desktop-клиент Stargem: Electron + React + Monaco Editor + xterm.js/node-pty ([решение 0006](../docs/decisions/0006-desktop-electron.md)).

Возможности: вход по magic link или «Продолжить без входа» (только бесплатные модели), своя панель окна, открытие папки проекта, проводник со встроенным поиском (по именам — Ctrl+P, по тексту — Ctrl+Shift+F, фильтр изменённых файлов, `файл:строка`, `:строка`), редактор с вкладками, git-статус, встроенный терминал, ИИ-агент с инструментами (чтение и поиск файлов, правки с diff «Принять / Отклонить», команды терминала после подтверждения), маркетплейс токенов, логотипы лабораторий у моделей (`src/renderer/src/assets/labs/`, монохромные SVG из lobe-icons, MIT).

## Команды (из корня)

- `pnpm install` — один раз; ставит Electron и собирает node-pty.
- `pnpm --dir desktop dev` — запуск с hot reload.
- `pnpm --dir desktop build` — сборка в `out/`; `pnpm --dir desktop start` — запуск собранного.
- `pnpm --dir desktop typecheck`
- `pnpm --dir desktop test` — `node:test`, Node.js 22+.

Клиенту нужны запущенные backend-сервисы (см. `docs/development/README.md`).

## Переменные окружения

| Переменная | По умолчанию |
| --- | --- |
| `STARGEM_AUTH_URL` | `http://localhost:8081` |
| `STARGEM_MARKET_URL` | `http://localhost:8082` |
| `STARGEM_AI_URL` | `http://localhost:8083` |

## Устройство

- `src/main/` — main-процесс: `auth.ts` (сессия, refresh-токен в `safeStorage`), `workspace.ts` (файлы проекта, watch, поиск, git), `terminal.ts` (node-pty), `agent.ts` (цикл агента), `stream.ts` (разбор SSE и tool calls), `index.ts` (окно и IPC).
- `src/preload/` — `window.stargem`.
- `src/shared/types.ts` — контракт IPC и типы API.
- `src/renderer/` — интерфейс на React; стили — `src/renderer/src/styles.css` по `docs/design/style-guide.md`.
- `tests/` — тесты `node:test`.
