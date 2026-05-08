create extension if not exists vector;
create extension if not exists pgcrypto;

create table if not exists legal_documents (
  id uuid primary key default gen_random_uuid(),
  corpus_name text not null,
  legal_base text not null,
  source_url text not null,
  source_hash text not null,
  snapshot_date date not null,
  created_at timestamptz not null default now()
);

create table if not exists legal_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references legal_documents(id) on delete cascade,
  article_ref text not null,
  title text,
  chapter text,
  content text not null,
  chunk_index int not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists legal_embeddings (
  id uuid primary key default gen_random_uuid(),
  chunk_id uuid not null references legal_chunks(id) on delete cascade,
  embedding vector(384) not null,
  model_name text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_legal_chunks_article_ref on legal_chunks(article_ref);
create index if not exists idx_legal_chunks_document_id on legal_chunks(document_id);
create index if not exists idx_legal_embeddings_chunk_id on legal_embeddings(chunk_id);

create index if not exists idx_legal_embeddings_cosine
  on legal_embeddings using ivfflat (embedding vector_cosine_ops) with (lists = 100);

create or replace function match_legal_chunks (
  query_embedding vector(384),
  match_threshold float,
  match_count int
)
returns table (
  chunk_id uuid,
  article_ref text,
  title text,
  chapter text,
  content text,
  source_url text,
  similarity float
)
language sql stable
as $$
  select
    lc.id as chunk_id,
    lc.article_ref,
    lc.title,
    lc.chapter,
    lc.content,
    ld.source_url,
    1 - (le.embedding <=> query_embedding) as similarity
  from legal_embeddings le
  join legal_chunks lc on lc.id = le.chunk_id
  join legal_documents ld on ld.id = lc.document_id
  where 1 - (le.embedding <=> query_embedding) >= match_threshold
  order by le.embedding <=> query_embedding
  limit match_count;
$$;

create table if not exists chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_ref text,
  created_at timestamptz not null default now()
);

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references chat_sessions(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  provider text,
  citations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
