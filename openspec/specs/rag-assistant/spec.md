# Spec: rag-assistant

## Requirement: Legal RAG Response

The system MUST answer user legal questions about the scoped corpus using retrieval-augmented generation and include citations.

### Scenario: User asks penal-code question
- **Given** the corpus is indexed
- **When** the user sends a question to `POST /api/chat`
- **Then** the response includes answer text, provider, disclaimer, and at least one citation

## Requirement: Provider Fallback

The system MUST support primary/fallback model routing between Groq and Cerebras.

### Scenario: Primary provider fails
- **Given** primary provider errors
- **When** chat generation is invoked
- **Then** fallback provider is used automatically

## Requirement: Corpus Version Visibility

The system MUST expose active legal-corpus metadata.

### Scenario: Check corpus version
- **Given** system is running
- **When** `GET /api/corpus/version` is called
- **Then** it returns corpus name, legal base and snapshot date

## Requirement: Ingestion Security

The system MUST protect ingestion trigger endpoints.

### Scenario: Ingest without admin key
- **Given** caller has no valid admin key
- **When** `POST /api/ingest/run` is called
- **Then** API returns unauthorized

