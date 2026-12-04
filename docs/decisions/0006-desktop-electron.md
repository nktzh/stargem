# 0006. Desktop-клиент — Electron + React + Monaco

Статус: Принято

## Решение

- `desktop/` — Electron (main + preload + renderer), TypeScript, React 19.
- Сборка — electron-vite (Vite). Пакет входит в pnpm workspace (`pnpm-workspace.yaml`).
- Редактор кода — Monaco Editor, терминал — xterm.js + node-pty.
- Renderer изолирован (`contextIsolation`, без Node.js); вся работа с файлами, сетью и процессами — в main-процессе через типизированный IPC (`src/shared/types.ts`, `window.stargem`).
- Refresh-токен хранится зашифрованным через Electron `safeStorage`.
- Шрифты и иконки из style guide подключаются локально пакетами `@fontsource/*` и `material-symbols`, без CDN.
- Тесты desktop — встроенный `node:test` (Node.js 22+, запуск `.ts` через type stripping). Библиотека тестирования не добавляется.

## Последствия

- Логика агента (цикл инструментов, разбор SSE) живёт в main-процессе и покрывается `node:test`.
- Упаковка в установщик (electron-builder и т. п.) не выбрана — отдельное решение.
