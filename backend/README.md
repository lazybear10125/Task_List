# Task_Todo Backend (Spring Boot 3 + SQLite + Flyway)

## Requirements
- Java 21
- Maven 3.9+

## Environment Configuration
Copy `.env.example` and configure environment variables as needed:
- `SERVER_PORT` (default `8080`)
- `APP_DB_URL` (default `jdbc:sqlite:./data/task_todo.db?foreign_keys=on&busy_timeout=5000`)
- `APP_JWT_SECRET` (recommended `>= 32` characters in persistent environments; if unset, an ephemeral HMAC-SHA256 key is generated at startup)
- `APP_CORS_ORIGINS` (default `http://localhost:5173,http://127.0.0.1:5173`)

## Database & Migrations
- Flyway migrations live in `src/main/resources/db/migration/` (`V1__init_schema.sql`).
- Hibernate runs with `ddl-auto: validate` so schema changes must go through versioned Flyway SQL scripts without destructive auto-DDL.
- Local SQLite database is stored in `./data/task_todo.db` when running the server.

## Run Locally
```bash
cd backend
mvn spring-boot:run
```

## API Docs (Swagger / OpenAPI)
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

## Run Tests & Package
```bash
cd backend
mvn clean test
mvn package -DskipTests
```
