# Образ сервиса auth. Собирается из каталога backend/ (нужен Cargo workspace и crates/common):
#   docker build -f backend/auth/Dockerfile backend
# Собирает только этот сервис и не зависит от образов других сервисов.

FROM rust:1-slim-bookworm AS build
WORKDIR /src
COPY . .
RUN cargo build --release -p auth

FROM debian:bookworm-slim
# Корневые сертификаты для TLS (rustls) — из build-стадии, без apt в runtime.
COPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
WORKDIR /app
COPY --from=build /src/target/release/auth /usr/local/bin/auth
EXPOSE 8081
CMD ["auth"]
