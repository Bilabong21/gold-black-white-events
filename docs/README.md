# BRCSA — Project Documentation

This document describes the repository layout, how the pieces interact, and steps to set up and test the application locally.

## Components
- `frontend/` — public React app (Vite + TypeScript + Tailwind)
- `admin/` — admin React app (Vite + JSX + Tailwind)
- `backend/` — Spring Boot (Java) service exposing REST and GraphQL
- `database/` — SQL migrations and schema files for PostgreSQL
- `docs/` — project documentation (this folder)

## Quickstart (development)

Prerequisites: Java 17, Maven, Node 18+, PostgreSQL 16

1. Start Postgres (docker-compose):

```bash
docker compose up -d postgres
```

2. Create database schema:

```bash
psql -h localhost -U brcsa -d brcsa -f database/schema/create_tables_full.sql
```

3. Start backend:

```bash
cd backend
mvn spring-boot:run
```

4. Start frontend and admin in separate terminals:

```bash
cd frontend && npm install && npm run dev
cd admin && npm install && npm run dev
```

5. Environment variables:
- Add `VITE_API_URL` in `frontend/.env` and `admin/.env` pointing to the backend API (e.g. `http://localhost:8080`).

## Mapping frontend/admin to backend

The frontend uses a light `supabase` shim (`frontend/src/lib/local-data.ts`) which will proxy common queries to the backend when `VITE_API_URL` is set. This reduces the amount of refactoring required while wiring the UI to the backend REST endpoints.

## Database schema

See `database/schema/create_tables_full.sql` for the full DDL. It creates tables for users, roles, categories, branches, groups, events, complaints and committee members.

## Deployment

- Use `docker-compose.yml` to run at least Postgres locally. Add a `backend` service in the compose file to run the Spring Boot app in containers.

## Next steps

- Implement UI upload endpoints for files (S3/local storage)
- Add authentication + role enforcement on backend endpoints
- Add tests and CI
# Documentation

This folder contains the main documentation areas for the BRCSA project.

## Structure
- SRS/: software requirements specification
- Architecture/: architecture documents and diagrams
- ERD/: entity relationship diagrams
- API/: REST API documentation
- GraphQL/: GraphQL schema and usage notes
- UserManual/: end-user documentation
- Deployment/: deployment guides and environment notes
- Testing/: test plans and reports
- MeetingNotes/: meeting summaries and decisions
