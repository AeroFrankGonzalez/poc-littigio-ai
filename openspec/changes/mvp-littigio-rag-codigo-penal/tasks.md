# Tasks: mvp-littigio-rag-codigo-penal

## 1. Repository and SDD foundation
- [x] Create monorepo structure with app/docs/infra/openspec.
- [x] Add README, `.gitignore`, `.env.example`.
- [x] Add PRD and OpenSpec change artifacts.

## 2. Application skeleton
- [x] Create Next.js app shell and polished MVP landing/chat view.
- [x] Add API contract handlers for chat, health, corpus version and ingest trigger.
- [x] Add provider abstraction and retriever scaffolding.

## 3. Data and infra
- [x] Add Supabase SQL migration for RAG tables and pgvector indexing.
- [x] Add seed metadata stub and ingest script scaffold.

## 4. Skills and operations
- [x] Add Groq, Cerebras and Neon skills under local `.codex/skills`.
- [x] Add doc maps and preflight scripts per skill.

## 5. Next implementation phase
- [x] Implement MVP embeddings and retrieval SQL RPC.
- [x] Implement real Groq/Cerebras API adapters.
- [x] Build seed ingestion for official-source MVP legal corpus snapshot.
- [ ] Add tests (unit + integration + contract).
- [ ] Replace MVP hash embeddings with provider/model embeddings when provider is selected.
- [ ] Expand corpus ingestion to full current Codigo Penal source snapshot.
