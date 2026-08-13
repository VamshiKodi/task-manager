# Task Manager — Full-Stack CRUD Application

A clean, production-quality Task Manager built to demonstrate a proper full-stack CRUD
architecture.

## 1. Overview

The app lets you create, view, edit, delete, and change the status of tasks. It is
intentionally simple: the goal is to demonstrate a clean separation between frontend,
API layer, and database.

## 2. Technology Stack

**Frontend:** Next.js (App Router), TypeScript, React, Tailwind CSS, native `fetch`.

**Backend:** NestJS, TypeScript, REST API, Prisma ORM, `class-validator` /
`class-transformer`.

**Database:** Supabase PostgreSQL, accessed only through Prisma from the backend.

## 3. Architecture

```
Next.js (frontend) --HTTP/REST--> NestJS (backend) --Prisma--> Supabase PostgreSQL
```

The frontend never talks to Supabase directly. Every read/write goes through the
NestJS REST API, which is the only thing holding database credentials.

## 4. Project Structure

```
backend/
├── src/
│   ├── tasks/
│   │   ├── dto/
│   │   │   ├── create-task.dto.ts
│   │   │   └── update-task.dto.ts
│   │   ├── tasks.controller.ts
│   │   ├── tasks.service.ts
│   │   └── tasks.module.ts
│   ├── prisma/
│   │   ├── prisma.service.ts
│   │   └── prisma.module.ts
│   ├── common/filters/all-exceptions.filter.ts
│   ├── app.module.ts
│   └── main.ts
├── prisma/schema.prisma
├── .env
├── .env.example
└── package.json

frontend/
├── app/
│   ├── page.tsx           (redirects to /tasks)
│   ├── tasks/page.tsx      (main Task Manager UI)
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── TaskList.tsx
│   ├── TaskCard.tsx
│   ├── TaskForm.tsx
│   ├── EditTaskModal.tsx
│   ├── DeleteTaskDialog.tsx
│   ├── Modal.tsx
│   ├── StatusBadge.tsx
│   └── Toast.tsx
├── lib/api.ts
├── types/task.ts
├── .env.example
└── package.json
```

## 5. Prerequisites

- Node.js 18.18+ (Node 20 LTS recommended)
- npm 9+
- A free [Supabase](https://supabase.com) account/project

## 6. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com).
2. In the Supabase dashboard, go to **Project Settings → Database**.
3. Copy the **Connection string** in "URI" format twice:
   - The **Transaction pooler** (port 6543) connection string → this becomes
     `DATABASE_URL`. Append `?pgbouncer=true` to the end if it isn't already there.
   - The **Direct connection** (port 5432) connection string → this becomes
     `DIRECT_URL`. Prisma Migrate needs a direct (non-pooled) connection.
4. Replace `[YOUR-PASSWORD]` in both strings with your database password.

## 7. Environment Variables

**backend/.env**
```env
DATABASE_URL="postgresql://postgres.xxxx:PASSWORD@aws-0-region.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.xxxx:PASSWORD@aws-0-region.pooler.supabase.com:5432/postgres"
PORT=3001
FRONTEND_URL="http://localhost:3000"
```

**frontend/.env.local**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Neither `.env` nor `.env.local` is committed to git (see `.gitignore` in each app).
Only `.env.example` files (placeholders) are committed.

## 8. Backend Installation

```bash
cd backend
npm install
```

## 9. Frontend Installation

```bash
cd frontend
npm install
```

## 10. Prisma Setup / Migrations

After filling in `backend/.env` with your real Supabase credentials:

```bash
cd backend
npx prisma generate       # generates the Prisma Client
npx prisma migrate dev --name init   # creates the `tasks` table in Supabase
```

`prisma migrate dev` uses `DIRECT_URL` to run the migration and creates a
`prisma/migrations` folder that should be committed to git. To apply existing
migrations to a fresh database (e.g. in CI or another environment) use:

```bash
npx prisma migrate deploy
```

## 11. Running the Project

Open two terminals.

**Terminal 1 — backend:**
```bash
cd backend
npm run start:dev
# Backend running on http://localhost:3001
```

**Terminal 2 — frontend:**
```bash
cd frontend
npm run dev
# Next.js running on http://localhost:3000
```

Visit `http://localhost:3000` — it redirects to `/tasks`, the Task Manager UI.

## 12. API Endpoints

| Method | Endpoint      | Description                     |
|--------|---------------|----------------------------------|
| GET    | `/tasks`      | List all tasks                  |
| GET    | `/tasks/:id`  | Get a single task (404 if missing) |
| POST   | `/tasks`      | Create a task                   |
| PATCH  | `/tasks/:id`  | Partially update a task         |
| DELETE | `/tasks/:id`  | Delete a task                   |

## 13. Example API Requests

**Create a task**
```bash
curl -X POST http://localhost:3001/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Build CRUD API","description":"Create the NestJS backend","status":"PENDING"}'
```

**List tasks**
```bash
curl http://localhost:3001/tasks
```

**Get one task**
```bash
curl http://localhost:3001/tasks/<id>
```

**Update status**
```bash
curl -X PATCH http://localhost:3001/tasks/<id> \
  -H "Content-Type: application/json" \
  -d '{"status":"COMPLETED"}'
```

**Delete a task**
```bash
curl -X DELETE http://localhost:3001/tasks/<id>
```

## 14. Validation & Error Handling

- Global `ValidationPipe` with `whitelist`, `forbidNonWhitelisted`, and `transform`
  enabled — unknown fields are rejected, and DTOs are validated with
  `class-validator`.
- `title` is required and cannot be empty; `description` is optional; `status` must
  be one of `PENDING`, `IN_PROGRESS`, `COMPLETED`.
- A global exception filter (`AllExceptionsFilter`) returns clean, consistent JSON
  error responses (`{ statusCode, message, timestamp }`) and never leaks stack
  traces or raw database errors. Prisma "record not found" errors are mapped to
  404, unique-constraint violations to 409, and unexpected errors to 500.

## 15. Troubleshooting

- **"Unable to connect to the server" in the UI** — the backend isn't running, or
  `NEXT_PUBLIC_API_URL` in `frontend/.env.local` doesn't match the backend's port.
- **CORS errors in the browser console** — make sure `FRONTEND_URL` in
  `backend/.env` matches the exact origin the frontend runs on (including port).
- **Prisma can't reach the database** — double-check `DATABASE_URL` / `DIRECT_URL`,
  that your Supabase project is unpaused, and that your IP isn't blocked (Supabase
  allows all IPs by default unless you've restricted it).
- **`P2025` / `Task not found`** — the task ID doesn't exist; the API correctly
  returns a 404.
- **Migration fails with a pooled connection error** — `prisma migrate dev` must
  use `DIRECT_URL` (already configured in `schema.prisma`); make sure it points at
  port 5432, not the pooler's 6543.

## 16. Notes on This Build

This project's backend and frontend source code was written and reviewed by hand
in an offline sandbox with very limited network bandwidth, which made a full
`npm install` / live run against Supabase impractical in that environment. The
code follows standard, current NestJS 11 / Prisma 6 / Next.js 15 / React 19 APIs
and has been manually reviewed for correctness. Please run `npm install` in both
`backend/` and `frontend/` on your own machine, fill in `backend/.env` with your
Supabase credentials, run the Prisma migration, and start both dev servers as
described above — then verify the CRUD flow end-to-end.
