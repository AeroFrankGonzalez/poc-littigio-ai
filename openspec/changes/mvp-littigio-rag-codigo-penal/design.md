# Design: mvp-littigio-rag-codigo-penal

## High-Level Architecture

- Next.js App Router on Vercel hosts UI + API handlers.
- Supabase Postgres with pgvector stores chunks and embeddings.
- Retriever queries top-k chunks and passes context into model provider.
- Provider layer uses configurable primary/fallback between Groq and Cerebras.

## RAG Data Model

- `legal_documents`: source legal document metadata and versioning.
- `legal_chunks`: chunk text and legal metadata by article/inciso.
- `legal_embeddings`: vector storage for semantic retrieval.
- `chat_sessions`, `chat_messages`: traceability and audit.

## Security Model

- Secret keys only in runtime secret stores (Vercel/Supabase).
- Admin ingestion endpoint requires `x-ingest-admin-key`.
- Server-only keys are never exposed to client components.

## UX Model

- Premium dark interface with animated transitions.
- Answer card contains provider, disclaimer and citations.
- MVP prioritizes clarity and trust signals over feature breadth.

