import { NextRequest } from "next/server";
import { streamWithFallback } from "../../../../lib/ai/provider";
import { legalDisclaimer, retrieveLegalContext, type ChatTurn } from "../../../../lib/rag/retriever";

type ChatRequest = {
  question?: string;
  history?: ChatTurn[];
};

const encoder = new TextEncoder();

export async function POST(req: NextRequest) {
  const body = (await req.json()) as ChatRequest;
  const question = body.question?.trim();
  const history = Array.isArray(body.history) ? body.history : [];

  if (!question) {
    return Response.json({ error: "question is required" }, { status: 400 });
  }

  const retrieval = await retrieveLegalContext(question, history);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      function send(payload: unknown) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      }

      try {
        let metaSent = false;
        for await (const event of streamWithFallback({
          question,
          topic: retrieval.topic,
          context: retrieval.contextChunks,
          history
        })) {
          if (event.type === "provider") {
            metaSent = true;
            send({
              type: "meta",
              provider: event.provider,
              retrieval_source: retrieval.source,
              disclaimer: legalDisclaimer(),
              citations: retrieval.citations.map((c) => ({
                article: c.article,
                source_url: c.source_url
              }))
            });
            continue;
          }

          send(event);
        }

        if (!metaSent) {
          send({ type: "error", error: "No se pudo iniciar el modelo." });
        }
      } catch {
        send({ type: "error", error: "No se pudo completar la respuesta." });
      } finally {
        controller.close();
      }
    }
  });

  return new Response(stream, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      "Content-Type": "text/event-stream; charset=utf-8",
      Connection: "keep-alive"
    }
  });
}
