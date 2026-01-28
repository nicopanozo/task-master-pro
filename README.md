# TaskMaster Pro

Professional, production-quality backend for a corporate task management SaaS. Built to demonstrate **Clean Architecture**, strong typing, validation, error handling, and testing.

## Overview

TaskMaster Pro is a REST API for managing tasks. It provides full CRUD operations, filtering by status, input validation, and consistent error responses. The codebase follows Clean Architecture: domain and application logic are independent of frameworks and databases; infrastructure and HTTP are pluggable.

## Tech Stack

| Layer        | Technology                          |
|-------------|--------------------------------------|
| Runtime     | Node.js 18+                          |
| Language    | TypeScript (strict)                  |
| Framework   | Express                             |
| ORM         | Prisma                              |
| Database    | SQLite (local, no external config)   |
| Validation  | Zod                                 |
| Testing     | Jest + Supertest                    |

## Folder Structure

```
task-master-pro/
├── prisma/
│   └── schema.prisma       # SQLite schema (Task model)
├── src/
│   ├── domain/             # Business entities and rules (no framework/DB)
│   │   └── entities/
│   │       └── Task.ts
│   ├── application/        # Use cases and ports (interfaces)
│   │   ├── ports/
│   │   │   └── ITaskRepository.ts
│   │   └── use-cases/
│   │       ├── CreateTaskUseCase.ts
│   │       ├── GetTasksUseCase.ts
│   │       ├── GetTaskByIdUseCase.ts
│   │       ├── UpdateTaskUseCase.ts
│   │       └── DeleteTaskUseCase.ts
│   ├── infrastructure/     # Persistence (Prisma, repositories)
│   │   └── persistence/
│   │       └── PrismaTaskRepository.ts
│   ├── interface/         # HTTP (Express routes, controllers, validation, errors)
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── validation/
│   │   ├── errors/
│   │   └── middleware/
│   ├── app.ts              # Wiring (DI: repository → use cases → controller)
│   └── index.ts            # Entry point (start server)
├── .cursorrules            # Cursor AI rules (architecture, typing, docs)
├── package.json
├── tsconfig.json
└── jest.config.js
```

- **Domain**: Pure task entity and types; no Express, Prisma, or I/O.
- **Application**: Use cases orchestrate domain and ports; ports define persistence contracts.
- **Infrastructure**: Implements ports (e.g. `PrismaTaskRepository`).
- **Interface**: Controllers validate input, call use cases, map to HTTP; global error handler maps domain/validation errors to status codes.

## Database Model

**Task** (table `tasks`):

| Field       | Type      | Constraints              |
|------------|-----------|---------------------------|
| id         | Int       | PK, auto-increment        |
| title      | String    | Required                  |
| description| String?   | Optional                  |
| status     | Enum      | `PENDING` \| `COMPLETED`  |
| created_at | DateTime  | Default: now()            |

## Running Locally

### Prerequisites

- Node.js 18+
- npm (or yarn/pnpm)

### Setup

```bash
# Clone and install
cd task-master-pro
npm install

# Copy env and set DB (optional; defaults in .env.example)
cp .env.example .env   # DATABASE_URL=file:./dev.db, PORT=3000

# Generate Prisma client and create SQLite DB
npm run db:generate
npm run db:push
```

### Start the API

```bash
# Development (watch mode)
npm run dev

# Production build and run
npm run build
npm start
```

API base: `http://localhost:3000`.

### Run Tests

```bash
npm test
```

Tests use a separate SQLite DB (`prisma/test.db`). The test script runs `prisma db push` then Jest.

## API Endpoints

| Method | Path             | Description                    |
|--------|------------------|--------------------------------|
| POST   | /api/tasks       | Create task (body: title, optional description, status) |
| GET    | /api/tasks       | List tasks (query: `?status=PENDING` or `?status=COMPLETED`) |
| GET    | /api/tasks/:id   | Get task by ID                 |
| PATCH  | /api/tasks/:id   | Update task (body: optional title, description, status) |
| DELETE | /api/tasks/:id   | Delete task                    |

- **Validation**: Request bodies validated with Zod; invalid input returns `400` with `error.code: "VALIDATION_ERROR"` and `details`.
- **Not found**: Missing task returns `404` with `error.code: "NOT_FOUND"`.
- **Health**: `GET /health` returns `200` with `{ "status": "ok" }`.
- **Root**: `GET /` returns API info and endpoint list (so the browser doesn’t show 404).

## Manual testing

The app is API-only (no frontend). After starting the server:

- **Browser**: Open `http://localhost:3000` — you’ll see JSON with API name and endpoints.
- **Terminal (curl)**:

```bash
# Root / health
curl http://localhost:3000
curl http://localhost:3000/health

# Create a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "My first task", "description": "Optional"}'

# List all tasks
curl http://localhost:3000/api/tasks

# Filter by status
curl "http://localhost:3000/api/tasks?status=PENDING"

# Get one task (replace 1 with the id from create)
curl http://localhost:3000/api/tasks/1

# Update task
curl -X PATCH http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated title", "status": "COMPLETED"}'

# Delete task
curl -X DELETE http://localhost:3000/api/tasks/1
```

You can also use **Postman**, **Insomnia**, or VS Code **REST Client** against the same URLs.

## How AI (Cursor) Was Used in Development

- **Architecture and rules**: Cursor was given the project context (Clean Architecture, tech stack, no shortcut code). A `.cursorrules` file was generated to enforce layers, strong typing, separation of concerns, and documentation standards.
- **Implementation**: Domain entities, use cases, ports, repository, controller, routes, validation (Zod), and global error handling were implemented with Cursor, following the rules and folder structure.
- **Tests**: Integration tests for CRUD and validation/error cases were added (Jest + Supertest), with Cursor used to align assertions and status codes with the API contract.
- **Documentation**: This README (overview, structure, run instructions, API summary, AI usage) was produced with Cursor to match the codebase and conventions.

Ongoing use: keep `.cursorrules` and this README in sync with new features; use Cursor for new use cases, endpoints, and tests within the same architecture.
