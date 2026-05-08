import { LEGAL_SOURCE_URL, PENAL_CODE_MVP_CORPUS, type LegalCorpusEntry } from "../legal/corpus";
import { createSupabaseServiceClient, hasSupabaseServerConfig } from "../supabase/server";
import { cosineSimilarity, createEmbedding } from "./embedding";

export type Citation = {
  article: string;
  source_url: string;
  chunk_id: string;
};

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export type RetrievalResult = {
  topic: string;
  contextChunks: string[];
  citations: Citation[];
  source: "supabase" | "local";
};

type RankedLegalEntry = LegalCorpusEntry & {
  chunkId: string;
  similarity: number;
};

function normalizeTopic(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function buildRetrievalQuery(question: string, history: ChatTurn[]): string {
  const recent = history
    .slice(-5)
    .map((turn) => `${turn.role}: ${turn.content}`)
    .join("\n");
  return `${recent}\nuser: ${question}`.trim();
}

export async function retrieveLegalContext(question: string, history: ChatTurn[] = []): Promise<RetrievalResult> {
  const query = buildRetrievalQuery(question.trim(), history);
  const retrieval = await retrieveRankedEntries(query);
  const ranked = retrieval.entries.slice(0, 3);

  const contextChunks = ranked.map((entry) => `${entry.articleRef} - ${entry.title}: ${entry.content}`);
  const citations = ranked.map((entry) => ({
    article: `Codigo Penal Colombiano - ${entry.articleRef}`,
    source_url: entry.sourceUrl,
    chunk_id: entry.chunkId
  }));

  return {
    topic: ranked[0] ? normalizeTopic(ranked[0].title) : "codigo_penal_colombiano",
    contextChunks,
    citations,
    source: retrieval.source
  };
}

export function legalDisclaimer(): string {
  return "Esta respuesta es informativa, se limita al corpus penal cargado y no reemplaza asesoria legal profesional.";
}

async function retrieveRankedEntries(query: string): Promise<{ entries: RankedLegalEntry[]; source: "supabase" | "local" }> {
  const topK = Number(process.env.RAG_TOP_K || 5);
  const threshold = Number(process.env.RAG_MIN_SCORE || 0.05);

  if (!hasSupabaseServerConfig()) {
    return { entries: localRetrieve(query, topK, threshold), source: "local" };
  }

  try {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase.rpc("match_legal_chunks", {
      query_embedding: createEmbedding(query),
      match_threshold: threshold,
      match_count: topK
    });

    if (error || !data?.length) {
      return { entries: localRetrieve(query, topK, threshold), source: "local" };
    }

    const mapped = data.map((row: Record<string, unknown>) => ({
      articleRef: String(row.article_ref),
      title: String(row.title || row.article_ref),
      chapter: String(row.chapter || "Codigo Penal colombiano"),
      sourceUrl: String(row.source_url || LEGAL_SOURCE_URL),
      content: String(row.content),
      keywords: [],
      chunkId: String(row.chunk_id),
      similarity: Number(row.similarity || 0)
    }));

    return { entries: refineByQueryTerms(query, mapped), source: "supabase" };
  } catch {
    return { entries: localRetrieve(query, topK, threshold), source: "local" };
  }
}

function localRetrieve(query: string, count: number, threshold: number): RankedLegalEntry[] {
  const queryEmbedding = createEmbedding(query);
  const normalizedQuery = query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const ranked = PENAL_CODE_MVP_CORPUS.map((entry, index) => {
    const contentEmbedding = createEmbedding(`${entry.articleRef} ${entry.title} ${entry.keywords.join(" ")} ${entry.content}`);
    const keywordBoost = entry.keywords.some((keyword) => normalizedQuery.includes(keyword.toLowerCase())) ? 0.3 : 0;
    return {
      ...entry,
      chunkId: `local-${index}-${normalizeTopic(entry.articleRef)}`,
      similarity: cosineSimilarity(queryEmbedding, contentEmbedding) + keywordBoost
    };
  })
    .filter((entry) => entry.similarity >= threshold)
    .sort((a, b) => b.similarity - a.similarity);

  const refined = refineByQueryTerms(query, ranked).slice(0, count);

  return refined.length ? refined : PENAL_CODE_MVP_CORPUS.slice(0, Math.min(count, 3)).map((entry, index) => ({
    ...entry,
    chunkId: `local-${index}-${normalizeTopic(entry.articleRef)}`,
    similarity: 0
  }));
}

function refineByQueryTerms(query: string, entries: RankedLegalEntry[]): RankedLegalEntry[] {
  const referencedArticles = Array.from(query.matchAll(/articulo\s+(\d+)/gi)).map((match) => match[1]);
  if (referencedArticles.length) {
    const explicitMatches = entries.filter((entry) =>
      referencedArticles.some((article) => entry.articleRef.toLowerCase() === `articulo ${article}`)
    );
    if (explicitMatches.length) {
      return explicitMatches.sort((a, b) => b.similarity - a.similarity);
    }
  }

  const tokens = query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 5)
    .filter(
      (token) =>
        ![
          "codigo",
          "penal",
          "colombiano",
          "sobre",
          "articulo",
          "respuesta",
          "usuario",
          "asistente",
          "littigio",
          "profesional",
          "informativa",
          "consulta"
        ].includes(token)
    );

  if (!tokens.length) {
    return entries;
  }

  const scored = entries.map((entry) => {
    const haystack = `${entry.articleRef} ${entry.title} ${entry.chapter} ${entry.content}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const lexicalScore = tokens.reduce((score, token) => score + (haystack.includes(token) ? 1 : 0), 0);
    return {
      entry,
      lexicalScore
    };
  });

  const exact = scored
    .filter((item) => item.lexicalScore > 0)
    .sort((a, b) => b.lexicalScore - a.lexicalScore || b.entry.similarity - a.entry.similarity)
    .map((item) => item.entry);

  return exact.length ? exact : entries;
}
