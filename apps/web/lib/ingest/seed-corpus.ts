import {
  LEGAL_BASE,
  LEGAL_CORPUS_NAME,
  LEGAL_SNAPSHOT_DATE,
  LEGAL_SOURCE_URL,
  PENAL_CODE_MVP_CORPUS
} from "../legal/corpus";
import { createEmbedding } from "../rag/embedding";
import { createSupabaseServiceClient, hasSupabaseServerConfig } from "../supabase/server";

export type SeedCorpusResult = {
  mode: "dry-run" | "commit";
  supabase_configured: boolean;
  documents: number;
  chunks: number;
  embeddings: number;
  message: string;
};

export async function seedMvpLegalCorpus(mode: "dry-run" | "commit"): Promise<SeedCorpusResult> {
  if (!hasSupabaseServerConfig()) {
    return {
      mode,
      supabase_configured: false,
      documents: 0,
      chunks: PENAL_CODE_MVP_CORPUS.length,
      embeddings: PENAL_CODE_MVP_CORPUS.length,
      message: "Supabase no esta configurado; el runtime usara fallback local del corpus MVP."
    };
  }

  if (mode === "dry-run") {
    return {
      mode,
      supabase_configured: true,
      documents: 1,
      chunks: PENAL_CODE_MVP_CORPUS.length,
      embeddings: PENAL_CODE_MVP_CORPUS.length,
      message: "Dry-run correcto; no se escribieron datos."
    };
  }

  const supabase = createSupabaseServiceClient();

  const { data: documents } = await supabase
    .from("legal_documents")
    .select("id")
    .eq("corpus_name", LEGAL_CORPUS_NAME)
    .eq("snapshot_date", LEGAL_SNAPSHOT_DATE);

  if (documents?.length) {
    await supabase.from("legal_documents").delete().in(
      "id",
      documents.map((doc) => doc.id)
    );
  }

  const { data: document, error: docError } = await supabase
    .from("legal_documents")
    .insert({
      corpus_name: LEGAL_CORPUS_NAME,
      legal_base: LEGAL_BASE,
      source_url: LEGAL_SOURCE_URL,
      source_hash: `mvp-${LEGAL_SNAPSHOT_DATE}-${PENAL_CODE_MVP_CORPUS.length}`,
      snapshot_date: LEGAL_SNAPSHOT_DATE
    })
    .select("id")
    .single();

  if (docError || !document) {
    throw new Error(`No se pudo crear legal_documents: ${docError?.message || "sin respuesta"}`);
  }

  let chunks = 0;
  let embeddings = 0;

  for (const [index, entry] of PENAL_CODE_MVP_CORPUS.entries()) {
    const { data: chunk, error: chunkError } = await supabase
      .from("legal_chunks")
      .insert({
        document_id: document.id,
        article_ref: entry.articleRef,
        title: entry.title,
        chapter: entry.chapter,
        content: entry.content,
        chunk_index: index,
        metadata: {
          keywords: entry.keywords,
          source_url: entry.sourceUrl
        }
      })
      .select("id")
      .single();

    if (chunkError || !chunk) {
      throw new Error(`No se pudo crear legal_chunks (${entry.articleRef}): ${chunkError?.message || "sin respuesta"}`);
    }
    chunks += 1;

    const { error: embeddingError } = await supabase.from("legal_embeddings").insert({
      chunk_id: chunk.id,
      embedding: createEmbedding(`${entry.articleRef} ${entry.title} ${entry.keywords.join(" ")} ${entry.content}`),
      model_name: process.env.RAG_EMBEDDING_MODEL || "littigio-hash-embedding-v1"
    });

    if (embeddingError) {
      throw new Error(`No se pudo crear legal_embeddings (${entry.articleRef}): ${embeddingError.message}`);
    }
    embeddings += 1;
  }

  return {
    mode,
    supabase_configured: true,
    documents: 1,
    chunks,
    embeddings,
    message: "Corpus MVP sembrado en Supabase."
  };
}

