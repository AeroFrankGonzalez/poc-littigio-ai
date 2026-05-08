alter table if exists legal_embeddings
  alter column embedding type vector(384);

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

