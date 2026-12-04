# Nginx

Используется только в production как reverse proxy к запущенному серверу Next.js (`frontend/`). Static export не является допущением проекта.

- [`frontend.conf.template`](frontend.conf.template) — шаблон конфигурации; переменные `STARGEM_SERVER_NAME` и `STARGEM_FRONTEND_UPSTREAM` подставляются через envsubst.
- TLS, кеширование, лимиты и схема развёртывания пока не определены.
