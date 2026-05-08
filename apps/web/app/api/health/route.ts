import { NextResponse } from "next/server";
import { hasSupabaseServerConfig } from "../../../lib/supabase/server";

export async function GET() {
  const provider = process.env.AI_PROVIDER_PRIMARY || "groq";
  return NextResponse.json({
    status: "ok",
    provider_primary: provider,
    provider_fallback: process.env.AI_PROVIDER_FALLBACK || "cerebras",
    groq_configured: Boolean(process.env.GROQ_API_KEY),
    cerebras_configured: Boolean(process.env.CEREBRAS_API_KEY),
    supabase_configured: hasSupabaseServerConfig(),
    rag_embedding_model: process.env.RAG_EMBEDDING_MODEL || "littigio-hash-embedding-v1",
    timestamp: new Date().toISOString()
  });
}
