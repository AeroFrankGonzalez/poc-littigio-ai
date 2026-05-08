# Change Proposal: mvp-littigio-rag-codigo-penal

## Why

Littigio needs a fast, presentable MVP to demonstrate AI-assisted legal retrieval focused on Colombian Penal Code.

## What Changes

1. Scaffold full-stack Next.js app on Vercel.
2. Add Supabase pgvector schema for legal corpus and chat traces.
3. Implement `/api/chat`, `/api/health`, `/api/corpus/version`, `/api/ingest/run` contracts.
4. Add RAG retrieval + provider routing abstraction (Groq primary, Cerebras fallback).
5. Add PRD + spec artifacts and secure repo defaults.

## Impact

- New deployment-ready app skeleton.
- New infra SQL/migration footprint.
- New operational baseline for legal ingest and retrieval.

