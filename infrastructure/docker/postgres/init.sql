-- Отдельная база на каждый сервис (решение 0007). Выполняется один раз при создании тома.
CREATE DATABASE stargem_auth;
CREATE DATABASE stargem_market;
CREATE DATABASE stargem_ai;

-- Базы для интеграционных тестов (`cargo test`), чтобы тесты не трогали данные разработки.
CREATE DATABASE stargem_auth_test;
CREATE DATABASE stargem_market_test;
CREATE DATABASE stargem_ai_test;
