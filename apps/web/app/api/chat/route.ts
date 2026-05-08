import { NextRequest, NextResponse } from "next/server";
import { generateWithFallback } from "../../../lib/ai/provider";
import { legalDisclaimer, retrieveLegalContext, type ChatTurn } from "../../../lib/rag/retriever";

type ChatRequest = {
  question?: string;
  history?: ChatTurn[];
};

export async function POST(req: NextRequest) {
  const body = (await req.json()) as ChatRequest;
  const question = body.question?.trim();
  const history = Array.isArray(body.history) ? body.history : [];

  if (!question) {
    return NextResponse.json({ error: "question is required" }, { status: 400 });
  }

  const retrieval = await retrieveLegalContext(question, history);
  const generated = await generateWithFallback({
    question,
    topic: retrieval.topic,
    context: retrieval.contextChunks,
    history
  });

  return NextResponse.json({
    answer: generated.answer,
    provider: generated.provider,
    retrieval_source: retrieval.source,
    disclaimer: legalDisclaimer(),
    citations: retrieval.citations.map((c) => ({
      article: c.article,
      source_url: c.source_url
    }))
  });
}
