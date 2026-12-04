# Образ сервиса ai-gateway. Собирается из каталога backend/ (нужен Cargo workspace и crates/common):
#   docker build -f backend/ai-gateway/Dockerfile backend
# Собирает только этот сервис и не зависит от образов других сервисов.

FROM rust:1-slim-bookworm AS build
WORKDIR /src
COPY . .
RUN cargo build --release -p ai-gateway

FROM debian:bookworm-slim
# Корневые сертификаты для TLS (rustls) — из build-стадии, без apt в runtime.
COPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
WORKDIR /app
COPY --from=build /src/target/release/ai-gateway /usr/local/bin/ai-gateway
COPY ai-gateway/config/models.toml /app/config/models.toml
ENV AI_MODELS_FILE=/app/config/models.toml
EXPOSE 8083
CMD ["ai-gateway"]
