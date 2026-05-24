# AGENTS.md — atomlearn

Compact instruction file for OpenCode sessions working on this AI-powered adaptive LMS.

## Repository Structure

```
/
├── frontend/          Next.js 16 + React 19 + Tailwind v4 + shadcn/ui
│   ├── prisma/schema.prisma    ← Single source of truth schema
│   ├── generated/prisma/       ← Prisma client output
│   ├── lib/seed.ts             ← Database seed script
│   └── app/                    ← Routes: /student/*, /instructor/*, /admin/*
├── backend/           FastAPI + uv (Python 3.12+)
│   ├── app/prisma_client/      ← Backend Prisma client (generated)
│   ├── app/seed/lessons.py     ← Lesson content seed
│   └── app/main.py             ← App entrypoint
```

## Developer Commands

**Frontend** (from `frontend/`):
```bash
pnpm install
pnpm dev          # localhost:3000, uses --turbopack
pnpm build        # Production build
pnpm typecheck    # tsc --noEmit
pnpm lint         # eslint
npx prisma generate          # Regenerate Prisma client
npx prisma db seed           # Run seed.ts
npx prisma migrate dev       # Create & apply migration
```

**Backend** (from `backend/`):
```bash
uv sync
uv run uvicorn app.main:app --reload   # localhost:8000
uv run pytest                           # Run tests
```

**API docs**: http://localhost:8000/docs

## Database & Prisma — Critical

- **Schema lives in `frontend/prisma/schema.prisma`** — this is the single source of truth.
- The backend has its own generated Prisma client at `backend/app/prisma_client/`. After any schema change, run `npx prisma generate` from `frontend/` — the backend's client may need a separate `prisma generate` if it uses a different output path.
- **Two database access patterns in backend**:
  1. `asyncpg` pool (raw SQL) — used for pgvector similarity search and the `podcast` table.
  2. Prisma client — used for ORM CRUD operations.
- The `podcast` table is created via raw SQL in `backend/app/core/database.py` on startup — it is **NOT** in the Prisma schema. Do not add it to schema.prisma or migrations will conflict.
- `LessonChunk` model has an embedding column: `Unsupported("vector(768)")` — requires `pgvector` extension enabled in Postgres.

## Environment Variables

**`frontend/.env`**:
```env
DATABASE_URL="postgresql://..."
BETTER_AUTH_SECRET=...
BETTER_AUTH_URL=http://localhost:3000
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

**`backend/.env`**:
```env
DATABASE_URL="postgresql://..."
GROQ_API_KEY=...
GEMINI_API_KEY=...
MISTRAL_API_KEY=...
DASHSCOPE_API_KEY=...
CORS_ORIGINS=["http://localhost:3000"]
```

## Auth & Roles

- Auth provider: **better-auth** with email/password + GitHub + Google OAuth.
- `UserProfile.role` enum: `STUDENT` | `INSTRUCTOR` | `ADMIN`.
- Role cookie `user_role` is set server-side (`httpOnly`) after registration. Navigation reads `session.user.role` client-side to route to the correct dashboard:
  - `STUDENT` → `/student`
  - `INSTRUCTOR` → `/instructor`
  - `ADMIN` → `/admin`
- The `sign-up` page creates a `UserProfile` with role via `registerUserProfile()` server action.

## Backend Architecture

| Directory | Purpose |
|-----------|---------|
| `app/routes/` | HTTP endpoints + WebSocket (`/api/*`) |
| `app/services/` | LLM router, RAG, embeddings, risk, gamification, analytics |
| `app/models/` | Pydantic schemas |
| `app/prompts/` | System prompt templates |
| `app/core/` | Config (`pydantic-settings`), DB connection, security |

**LLM Router** (`app/services/llm.py`):
- Supports **Groq** (OpenAI-compatible client, base_url `https://api.groq.com/openai/v1`) and **Gemini** (`google-genai` SDK).
- Default models: `llama-3.3-70b-versatile` (Groq), `gemini-2.0-flash` (Gemini).
- `generate_safe()` falls back through provider list on failure.

**RAG Pipeline** (`app/services/rag.py`):
- Uses `pgvector` for similarity search on `lesson_chunk.embedding` (768-dim).
- Embeddings generated via Gemini (`app/services/embeddings.py`).
- Falls back to keyword search if pgvector is unavailable.

## Frontend Conventions

- **Dark theme is hardcoded** (`bg-[#101113]`, `bg-[#0c0d0f]`) — `next-themes` is installed but not actively toggled. Keep new pages dark.
- Use **shadcn/ui** components from `components/ui/`. Add new ones with `npx shadcn@latest add <component>`.
- **LMS shared components** live in `components/lms/` (ProgressRing, XPBar, BadgeCard, RiskBadge, etc.).
- **API client** is `lib/api.ts` — typed wrapper around `fetch` with base URL from `NEXT_PUBLIC_API_URL`.
- **Types** are centralized in `lib/types.ts` — keep in sync with backend Pydantic schemas.
- Icons from `@phosphor-icons/react`.
- Animation via `motion/react` (successor to framer-motion).

## Testing

- Backend tests: `backend/tests/test_api.py`, `backend/tests/test_ws.py`.
- Run with `uv run pytest` from `backend/`.

## Seed Data

- **Full seed** (courses, modules, lessons, instructors, demo students): `npx prisma db seed` from `frontend/`.
- **Lesson content seed** (for RAG): `python backend/app/seed/lessons.py` (requires backend env).
- Real atomcamp courses are seeded: AI Bootcamp (75K), Data Analytics (50K), Agentic AI (50K), Automation (30K), Excel (5K), Python (5K).

## Important Gotchas

1. **Prisma schema changes**: Always run migrations from `frontend/`. Coordinate schema changes — one person owns the file to avoid conflicts.
2. **Backend CORS**: `cors_origins` in `backend/app/core/config.py` must include the frontend origin.
3. **pgvector required**: The `vector(768)` type in `LessonChunk` requires the `pgvector` Postgres extension. If missing, RAG falls back to keyword search.
4. **No middleware route guards**: Auth checks are client-side or page-level. Do not assume middleware protects `/admin` or `/instructor`.
5. **Two Prisma clients**: Frontend uses `@/generated/prisma/client` (with `PrismaPg` adapter). Backend uses its own generated client under `app/prisma_client/`. They share the same schema but generation is separate.
6. **Backend `database.py` bootstraps the `podcast` table** via raw SQL. This table is intentionally outside Prisma migrations.
