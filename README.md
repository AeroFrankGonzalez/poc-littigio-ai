# Littigio AI MVP

Professional MVP for a Colombian legal RAG assistant focused on the **Codigo Penal colombiano**.

## Product Goal

Deliver an impressive, production-oriented MVP for Littigio with:
- Modern UX (Next.js + shadcn/ui + Framer Motion)
- RAG over Colombian Penal Code corpus (v1 scope)
- Deployable frontend/backend on Vercel
- Supabase (Postgres + pgvector) as primary datastore
- Model routing with Groq primary and Cerebras fallback

## Architecture

- `apps/web`: Next.js App Router frontend + API route handlers
- `infra/supabase`: SQL schema, migrations, seed data
- `openspec`: SDD artifacts (proposal, design, tasks, spec deltas)
- `docs`: PRD, architecture and operational docs
- `packages`: shared UI/config modules (extensible)

## Security Baseline

- No secrets committed to git
- Real keys must live in Vercel/Supabase secret managers
- `.env.example` documents required variables without values

## Quick Start

1. Copy `.env.example` into local private `.env` when needed.
2. Configure secrets in Vercel project settings.
3. Apply Supabase migrations in `infra/supabase/migrations`.
4. Start app from `apps/web`.

## Required Environment Variables

See `.env.example`.

Production secrets must be configured in Vercel project settings:

- `GROQ_API_KEY`
- `CEREBRAS_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `INGEST_ADMIN_KEY`

After Supabase migrations are applied, seed the MVP corpus:

```bash
curl -X POST "$APP_URL/api/ingest/run" \
  -H "Content-Type: application/json" \
  -H "x-ingest-admin-key: $INGEST_ADMIN_KEY" \
  -d '{"mode":"commit"}'
```

## API Contracts (MVP)

- `POST /api/chat`: RAG answer with citations and disclaimer
- `GET /api/health`: app/provider/db status
- `GET /api/corpus/version`: current legal corpus snapshot
- `POST /api/ingest/run`: admin ingestion trigger (dry-run or commit mode)

## Current Scope

- Domain corpus: Colombian Penal Code (Ley 599 de 2000, valid consolidated text for ingest snapshot)
- v1 excludes jurisprudence and non-penal legal corpora

## SDD Workflow

This repo follows OpenSpec-style spec-driven development:
- `openspec/changes/mvp-littigio-rag-codigo-penal/proposal.md`
- `openspec/changes/mvp-littigio-rag-codigo-penal/design.md`
- `openspec/changes/mvp-littigio-rag-codigo-penal/tasks.md`
- `openspec/specs/rag-assistant/spec.md`

## Delivery Docs

- `docs/STATUS.md`: current production status and validation evidence.
- `docs/CLOSURE.md`: MVP closure note and handoff.
- `docs/TECHNICAL_DEBT.md`: prioritized technical debt for the next cycle.
