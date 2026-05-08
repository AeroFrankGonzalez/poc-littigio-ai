# Delivery Status - Littigio AI MVP

Date: 2026-05-09

## Executive Status

Status: delivered and deployed to production.

Production URL: https://web-delta-wheat-97.vercel.app

Repository: https://github.com/AeroFrankGonzalez/poc-littigio-ai

## Delivered Scope

- Next.js App Router frontend and backend API on Vercel.
- Official Littigio visual assets integrated in the frontend.
- Multi-turn legal chat experience with rotating suggested questions.
- Server-side AI generation with Groq as primary provider and Cerebras as fallback.
- Supabase Postgres with pgvector schema for legal chunk retrieval.
- MVP corpus focused on selected Colombian Penal Code topics.
- RAG responses with legal disclaimer and citations.
- Guardrails to avoid user-visible citations or articles outside retrieved context.
- Protected ingestion endpoint for corpus seeding.
- OpenSpec-style SDD artifacts for proposal, design, tasks and assistant spec.
- Playwright E2E smoke test for branding, chat interaction, RAG response and follow-up context.

## Production Runtime

- App hosting: Vercel project `web`.
- Database: Supabase Postgres with pgvector.
- AI primary: Groq.
- AI fallback: Cerebras.
- RAG corpus snapshot: `2026-05-08`.
- Current embedding strategy: `littigio-hash-embedding-v1`.

## Validation Evidence

Latest local validation:

```bash
npm run typecheck
npm run build
PLAYWRIGHT_BASE_URL=https://web-delta-wheat-97.vercel.app npm run test:e2e
```

Latest production smoke checks:

- `/api/health` returned configured Groq, Cerebras and Supabase.
- `/api/chat` answered a Colombian Penal Code question with `retrieval_source: "supabase"`.
- `/api/chat/stream` returned progressive response events with a single recovered citation for the tested follow-up flow.

## Known Constraints

- The corpus is intentionally narrow for MVP demonstration.
- Legal text content is summarized in MVP chunks; full article-level authoritative ingestion remains future work.
- The current embedding implementation is deterministic and local, suitable for MVP routing but not final semantic search quality.
