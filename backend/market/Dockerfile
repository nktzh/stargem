# Образ сервиса market. Собирается из каталога backend/ (нужен Cargo workspace и crates/common):
#   docker build -f backend/market/Dockerfile backend
# Собирает только этот сервис и не зависит от образов других сервисов.

FROM rust:1-slim-bookworm AS build
WORKDIR /src
COPY . .
RUN cargo build --release -p market

FROM debian:bookworm-slim
# Корневые сертификаты для TLS (rustls) — из build-стадии, без apt в runtime.
COPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
WORKDIR /app
COPY --from=build /src/target/release/market /usr/local/bin/market
EXPOSE 8082
CMD ["market"]
