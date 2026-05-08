# PRD - Littigio AI MVP

## Objective

Build an MVP that can answer user questions about the Colombian Penal Code using retrieval-augmented generation with legal citations.

## Business Outcome

- Impress first client demo with professional UX and reliable legal-answer flow.
- Reduce time to find relevant penal code articles.
- Create a secure, scalable baseline for later legal-domain expansion.

## Target Users

- Legal assistants
- Junior lawyers
- Compliance analysts

## MVP Scope

- Chat interface with contextual legal answers
- Corpus limited to Colombian Penal Code
- Citation-aware responses + legal disclaimer
- Deploy on Vercel, data on Supabase pgvector
- Groq primary generation and Cerebras fallback

## Out of Scope (MVP)

- Multi-domain legal corpus
- Full jurisprudence integration
- Case-management workflow

## Success Metrics

- P95 response under 8 seconds for non-streaming fallback response
- Citation coverage in 100% of user-visible answers
- 0 committed secrets

