"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Citation = {
  article: string;
  source_url: string;
};

type StreamEvent =
  | {
      type: "meta";
      provider: string;
      retrieval_source?: string;
      disclaimer: string;
      citations: Citation[];
    }
  | { type: "delta"; delta: string }
  | { type: "done" }
  | { type: "error"; error: string };

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string;
  retrievalSource?: string;
  disclaimer?: string;
  citations?: Citation[];
};

const QUESTION_BANK: string[] = [
  "¿Qué establece el artículo 103 del Código Penal colombiano?",
  "¿Cuál es la diferencia entre homicidio doloso y culposo?",
  "¿Qué sanción aplica al hurto calificado?",
  "¿Cómo se tipifica la violencia intrafamiliar en Colombia?",
  "¿Qué dice la ley penal sobre lesiones personales?",
  "¿Cómo se configura el delito de extorsión?",
  "¿Qué elementos exige el tipo penal de fraude procesal?",
  "¿Qué significa tentativa en materia penal colombiana?",
  "¿Cuál es el marco legal para delitos informáticos?",
  "¿Qué diferencia hay entre autor y cómplice?",
  "¿Qué causales de ausencia de responsabilidad existen?",
  "¿Qué implica la legítima defensa en el Código Penal?",
  "¿Cómo se regula el concurso de delitos?",
  "¿Qué contempla la norma sobre inasistencia alimentaria?",
  "¿Qué pena se prevé para cohecho en servidor público?",
  "¿Cómo se define el dolo eventual?",
  "¿Cuándo aplica la preclusión en proceso penal?",
  "¿Qué lineamientos hay sobre abuso de confianza?",
  "¿Cómo se sanciona la falsedad en documento?",
  "¿Cuál es la estructura del delito de lavado de activos?"
];

function pickRandomSuggestions(input: string[], count: number): string[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

export function ChatShell() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSuggestions(pickRandomSuggestions(QUESTION_BANK, 4));
  }, []);

  const canSubmit = useMemo(() => !!question.trim() && !loading, [question, loading]);

  async function handleAsk(prefilledQuestion?: string) {
    const currentQuestion = (prefilledQuestion ?? question).trim();
    if (!currentQuestion) {
      return;
    }

    const userMessage: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: currentQuestion
    };
    const assistantMessageId = `a-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const historyPayload = messages
      .filter((m) => m.content.trim())
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMessage, { id: assistantMessageId, role: "assistant", content: "" }]);
    setQuestion("");
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: currentQuestion,
          history: historyPayload
        })
      });
      if (!res.ok || !res.body) {
        throw new Error("No se pudo procesar la consulta.");
      }

      await readEventStream(res.body, (event) => {
        if (event.type === "meta") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessageId
                ? {
                    ...m,
                    provider: event.provider,
                    retrievalSource: event.retrieval_source,
                    disclaimer: event.disclaimer,
                    citations: event.citations
                  }
                : m
            )
          );
          return;
        }

        if (event.type === "delta") {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantMessageId ? { ...m, content: `${m.content}${event.delta}` } : m))
          );
          return;
        }

        if (event.type === "error") {
          throw new Error(event.error);
        }
      });
    } catch (e) {
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantMessageId ? { ...m, content: "Ocurrió un error al generar la respuesta." } : m))
      );
      setError(e instanceof Error ? e.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="brand-stage" data-testid="littigio-chat">
      <div className="container">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <Image src="/brand/littigio-wordmark.png" alt="Littigio" width={434} height={129} priority />
          <p style={{ color: "var(--muted)", marginTop: 8, marginBottom: 0 }}>
            Asistente legal con RAG sobre Código Penal colombiano
          </p>
        </motion.div>

        <div className="panel" style={{ padding: 20, marginTop: 24 }}>
          <label htmlFor="question">Consulta legal</label>
          <textarea
            suppressHydrationWarning
            data-testid="legal-question-input"
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && canSubmit) {
                e.preventDefault();
                void handleAsk();
              }
            }}
            placeholder="Ejemplo: ¿Cuál es el artículo sobre homicidio simple en Colombia?"
            style={{
              width: "100%",
              minHeight: 140,
              marginTop: 8,
              borderRadius: 8,
              border: "1px solid rgba(228, 193, 125, 0.36)",
              background: "rgba(24, 11, 15, 0.78)",
              color: "#f7f0de",
              padding: 12
            }}
          />
          <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {suggestions.map((s) => (
              <button
                key={s}
                data-testid="suggested-question"
                onClick={() => void handleAsk(s)}
                disabled={loading}
                style={{
                  textAlign: "left",
                  borderRadius: 8,
                  border: "1px solid rgba(228, 193, 125, 0.35)",
                  background: "rgba(24, 11, 15, 0.62)",
                  color: "#f7f0de",
                  padding: "8px 10px",
                  fontSize: 13,
                  cursor: loading ? "default" : "pointer"
                }}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            data-testid="submit-question"
            onClick={() => void handleAsk()}
            disabled={!canSubmit}
            style={{
              marginTop: 12,
              borderRadius: 8,
              border: "1px solid #e4c17d",
              background: canSubmit ? "#e4c17d" : "#a38a58",
              color: "#4b1020",
              fontWeight: 700,
              padding: "10px 14px",
              cursor: canSubmit ? "pointer" : "default"
            }}
          >
            {loading ? "Consultando..." : "Consultar"}
          </button>
        </div>

        {error ? (
          <div className="panel" style={{ padding: 16, marginTop: 16, borderColor: "#e4c17d" }}>
            {error}
          </div>
        ) : null}

        {messages.length > 0 ? (
          <div className="panel" style={{ padding: 20, marginTop: 16 }}>
            <h3 style={{ marginTop: 0 }}>Conversación</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  data-testid={m.role === "user" ? "user-message" : "assistant-message"}
                  style={{
                    border: "1px solid rgba(228, 193, 125, 0.24)",
                    borderRadius: 8,
                    padding: 12,
                    background: m.role === "user" ? "rgba(38, 20, 27, 0.8)" : "rgba(17, 10, 14, 0.76)"
                  }}
                >
                  <div style={{ fontSize: 12, color: "#e4c17d", marginBottom: 6 }}>
                    {m.role === "user" ? "Tú" : "Littigio AI"}
                    {m.provider ? ` · ${m.provider}` : ""}
                    {m.retrievalSource ? ` · rag:${m.retrievalSource}` : ""}
                  </div>
                  <div style={{ whiteSpace: "pre-wrap" }}>{m.content || (m.role === "assistant" ? "Generando..." : "")}</div>
                  {m.role === "assistant" && m.disclaimer ? (
                    <p style={{ color: "#f7d69a", marginTop: 8, marginBottom: 0 }}>{m.disclaimer}</p>
                  ) : null}
                  {m.role === "assistant" && m.citations?.length ? (
                    <ul style={{ marginTop: 8, marginBottom: 0 }}>
                      {m.citations.map((c, i) => (
                        <li key={`${m.id}-${c.article}-${i}`}>
                          {c.article} - {c.source_url}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

async function readEventStream(body: ReadableStream<Uint8Array>, onEvent: (event: StreamEvent) => void): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const eventBlock of events) {
      const dataLine = eventBlock
        .split("\n")
        .map((line) => line.trim())
        .find((line) => line.startsWith("data:"));

      if (!dataLine) {
        continue;
      }

      const payload = dataLine.slice("data:".length).trim();
      if (!payload) {
        continue;
      }

      onEvent(JSON.parse(payload) as StreamEvent);
    }
  }
}
