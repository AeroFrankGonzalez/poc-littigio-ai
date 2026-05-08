# Technical Debt - Littigio AI MVP

Date: 2026-05-09

## Priority 1

### Authoritative Corpus Ingestion

The MVP uses curated Penal Code chunks for demo scope. Replace this with a repeatable ingestion pipeline from authoritative Colombian legal sources, including source hashing, article version metadata and automated diff detection.

### Semantic Embeddings

The current embedding model is `littigio-hash-embedding-v1`. It is deterministic and useful for MVP wiring, but it should be replaced with a semantic embedding provider and evaluated with legal retrieval benchmarks.

### Legal QA Dataset

Create a small goldens dataset with expected articles, acceptable answer boundaries and prohibited hallucinations. Use it in CI for `/api/chat` and `/api/chat/stream`.

## Priority 2

### Streaming Architecture

The frontend receives progressive output from the backend. The backend currently applies guardrails before sending model text, which favors safety over true token passthrough. For production, implement provider streaming with incremental guardrail strategy or final-answer reconciliation.

### Observability

Add structured logs and metrics for provider latency, fallback rate, retrieval source, retrieved article refs, guardrail activation and error rates. Avoid logging user-sensitive legal facts by default.

### Session Persistence

Persist chat sessions and messages in Supabase once user identity, retention and privacy requirements are defined. Current chat history lives in browser state for MVP simplicity.

## Priority 3

### Provider Evaluation

Benchmark Groq and Cerebras with the legal QA dataset. Track response quality, latency, cost and failure modes before changing defaults.

### Domain Expansion

Extend corpus support beyond the Penal Code only after the ingestion and QA gates are reliable. Candidate expansions: criminal procedure, constitutional references and selected jurisprudence.

### Product Hardening

Add loading states for slow provider responses, copy/export controls, citation deep links, responsive visual QA snapshots and accessibility pass.

## Security Follow-Up

- Keep `SUPABASE_SERVICE_ROLE_KEY` server-only.
- Keep `INGEST_ADMIN_KEY` out of client bundles and logs.
- Add rate limiting before broader external testing.
- Review legal disclaimer and client-facing terms before public use.
