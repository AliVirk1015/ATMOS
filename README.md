# AI Hackathon Template

Fullstack AI hackathon starter with Next.js frontend and FastAPI backend.

## Structure

```
/
├── frontend/          Next.js 16 + shadcn/ui + Tailwind v4
├── backend/           FastAPI + uv
└── README.md
```

## Prerequisites

- Node.js + pnpm (or bun)
- Python 3.12 + uv

## Getting Started

### Frontend

```bash
cd frontend
pnpm install   # or bun install
pnpm dev       # or bun dev
```

Runs at [http://localhost:3000](http://localhost:3000)

### Backend

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload
```

Runs at [http://localhost:8000](http://localhost:8000)

API docs: [http://localhost:8000/docs](http://localhost:8000/docs)

## Environment Variables

Create `backend/.env`:

```env
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
CORS_ORIGINS=["http://localhost:3000"]
```

## Adding shadcn Components

```bash
cd frontend
npx shadcn@latest add button
```

## Backend Architecture

| Directory | Purpose |
|-----------|---------|
| `app/routes/` | HTTP endpoints + WebSocket |
| `app/services/` | LLM, RAG, vector DB, ingestion |
| `app/models/` | Pydantic schemas |
| `app/prompts/` | Reusable prompt templates |
| `app/core/` | Config, security |

## Tests

```bash
cd backend
uv run pytest
```

## Database schema workflow

This repo currently uses `prisma db push` (not `prisma migrate dev`) to keep the
database schema aligned during hackathon work. Migration history is out of sync
with the live schema, so `migrate dev` will fail unless you reconcile migrations.

Use this flow:

```bash
cd frontend
npx prisma generate
npx prisma db push
```
