export type AIProvider = "groq" | "cerebras";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type GenerationInput = {
  question: string;
  topic?: string;
  context: string[];
  history: Array<{ role: "user" | "assistant"; content: string }>;
};

export type GenerationOutput = {
  provider: AIProvider | "local";
  answer: string;
};

export type GenerationStreamEvent =
  | { type: "provider"; provider: AIProvider | "local" }
  | { type: "delta"; delta: string }
  | { type: "done" };

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

const SYSTEM_PROMPT = [
  "Eres Littigio AI, un asistente legal colombiano para un MVP de RAG.",
  "Responde en espanol claro, profesional y util para abogados.",
  "Usa exclusivamente el contexto recuperado del Codigo Penal colombiano incluido en el prompt.",
  "Cada respuesta debe quedar anclada en los articulos recuperados; no cambies de articulo si el seguimiento del usuario se refiere al tema anterior.",
  "Si el usuario hace una pregunta de seguimiento, conecta la respuesta con el historial conversacional.",
  "No inventes articulos, penas exactas ni jurisprudencia que no este en el contexto.",
  "No recomiendes consultar fuentes externas, jurisprudencia o codigos no cargados salvo que el usuario lo pida o que el corpus recuperado sea insuficiente.",
  "Incluye una orientacion practica de litigio cuando el usuario pregunte por juicio, defensa, pruebas o estrategia.",
  "Cuando el contexto sea limitado, dilo de forma breve y responde con lo que si permite concluir el corpus.",
  "Cierra con una nota breve cuando haga falta aclarar que se requiere revision de expediente o asesoria profesional."
].join(" ");

function getProviderOrder(): AIProvider[] {
  const primary = normalizeProvider(process.env.AI_PROVIDER_PRIMARY || "groq");
  const fallback = normalizeProvider(process.env.AI_PROVIDER_FALLBACK || "cerebras");
  return primary === fallback ? [primary] : [primary, fallback];
}

function normalizeProvider(value: string): AIProvider {
  return value.toLowerCase() === "cerebras" ? "cerebras" : "groq";
}

function getProviderConfig(provider: AIProvider): { apiKey?: string; model: string; baseUrl: string } {
  if (provider === "cerebras") {
    return {
      apiKey: process.env.CEREBRAS_API_KEY,
      model: process.env.CEREBRAS_MODEL || "llama-4-scout-17b-16e-instruct",
      baseUrl: "https://api.cerebras.ai/v1"
    };
  }

  return {
    apiKey: process.env.GROQ_API_KEY,
    model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
    baseUrl: "https://api.groq.com/openai/v1"
  };
}

function buildMessages(input: GenerationInput): ChatMessage[] {
  const context = input.context.length ? input.context.join("\n\n") : "No hay contexto recuperado.";
  const trimmedHistory = input.history.slice(-8).map((message) => ({
    role: message.role,
    content: message.content.slice(0, 1800)
  }));

  return [
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "system",
      content: `Contexto RAG recuperado:\n${context}`
    },
    ...trimmedHistory,
    { role: "user", content: input.question }
  ];
}

async function runProvider(provider: AIProvider, input: GenerationInput): Promise<GenerationOutput> {
  const config = getProviderConfig(provider);
  if (!config.apiKey) {
    throw new Error(`Missing API key for ${provider}`);
  }

  const res = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: config.model,
      messages: buildMessages(input),
      temperature: 0.2,
      max_tokens: 900
    })
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${provider} chat completion failed (${res.status}): ${body.slice(0, 500)}`);
  }

  const data = (await res.json()) as ChatCompletionResponse;
  const answer = data.choices?.[0]?.message?.content?.trim();
  if (!answer) {
    throw new Error(`${provider} returned an empty answer`);
  }

  return {
    provider,
    answer: guardAnswerAgainstContext(answer, input)
  };
}

export async function generateWithFallback(input: GenerationInput): Promise<GenerationOutput> {
  const order = getProviderOrder();
  let lastError: unknown = null;
  for (const provider of order) {
    try {
      return await runProvider(provider, input);
    } catch (error) {
      lastError = error;
    }
  }

  return {
    provider: "local",
    answer: buildLocalAnswer(input, lastError)
  };
}

export async function* streamWithFallback(input: GenerationInput): AsyncGenerator<GenerationStreamEvent> {
  const order = getProviderOrder();
  let lastError: unknown = null;

  for (const provider of order) {
    try {
      const output = await runProvider(provider, input);
      yield { type: "provider", provider };
      for (const delta of chunkText(output.answer, 28)) {
        yield { type: "delta", delta };
      }
      yield { type: "done" };
      return;
    } catch (error) {
      lastError = error;
    }
  }

  yield { type: "provider", provider: "local" };
  const local = buildLocalAnswer(input, lastError);
  for (const delta of chunkText(local, 24)) {
    yield { type: "delta", delta };
  }
  yield { type: "done" };
}

function buildLocalAnswer(input: GenerationInput, lastError: unknown): string {
  const context = input.context.slice(0, 3).join("\n");
  return [
    "Con base en el corpus penal recuperado, la respuesta debe partir de estos fragmentos normativos:",
    context,
    "Para litigio, organiza el analisis en hechos probados, tipo penal aplicable, elemento subjetivo, prueba disponible y posibles controversias probatorias."
  ]
    .filter(Boolean)
    .join("\n\n");
}

function guardAnswerAgainstContext(answer: string, input: GenerationInput): string {
  const allowedArticles = extractAllowedArticleNumbers(input.context);
  const mentionedArticles = extractMentionedArticleNumbers(answer);
  const hasForbiddenArticle = mentionedArticles.some((article) => !allowedArticles.has(article));
  const contextText = input.context.join("\n").toLowerCase();
  const contradictsContext =
    input.context.length > 0 && /no se encuentra informacion especifica|no se encuentra información específica/i.test(answer);
  const introducesOutOfContextDefense =
    /leg[ií]tima defensa|estado de necesidad|ausencia de responsabilidad|pena menor|absoluci[oó]n/i.test(answer) &&
    !/legitima defensa|estado de necesidad|ausencia de responsabilidad|pena menor|absolucion/i.test(
      contextText.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    );

  if (!hasForbiddenArticle && !contradictsContext && !introducesOutOfContextDefense) {
    return answer;
  }

  return buildGroundedAnswer(input);
}

function extractAllowedArticleNumbers(context: string[]): Set<string> {
  const allowed = new Set<string>();
  for (const chunk of context) {
    const matches = chunk.matchAll(/Articulo\s+(\d+)/gi);
    for (const match of matches) {
      allowed.add(match[1]);
    }
  }
  return allowed;
}

function extractMentionedArticleNumbers(answer: string): string[] {
  return Array.from(answer.matchAll(/art[ií]culo\s+(\d+)/gi)).map((match) => match[1]);
}

function buildGroundedAnswer(input: GenerationInput): string {
  const fragments = input.context.slice(0, 3).map(parseContextChunk).filter(Boolean);
  if (!fragments.length) {
    return "No encontre fragmentos suficientes del Codigo Penal colombiano en el corpus MVP para responder con seguridad.";
  }

  const lines = fragments.map(
    (fragment) => `${fragment.article} (${fragment.title}): ${fragment.content}`
  );
  const asksForLitigation = /juicio|defensa|prueba|estrateg|audiencia|resolver|proceso/i.test(input.question);

  return [
    `Con el corpus recuperado, la referencia aplicable es ${fragments[0].article}.`,
    lines.join("\n"),
    asksForLitigation
      ? "En juicio, el analisis practico debe concentrarse en acreditar o controvertir el dano, la incapacidad medico legal, las secuelas, el mecanismo de causacion, el nexo causal y la responsabilidad atribuida al procesado."
      : "Para usarlo en el caso, organiza la consulta por hecho probado, conducta atribuida, nexo causal, soporte medico legal y controversias probatorias.",
    "No afirmo penas exactas ni articulos no recuperados por este RAG."
  ].join("\n\n");
}

function parseContextChunk(chunk: string): { article: string; title: string; content: string } {
  const match = chunk.match(/^(Articulo\s+\d+)\s+-\s+([^:]+):\s+([\s\S]+)$/i);
  if (!match) {
    return {
      article: "fragmento recuperado",
      title: "Codigo Penal colombiano",
      content: chunk
    };
  }

  return {
    article: match[1],
    title: match[2],
    content: match[3]
  };
}

function chunkText(input: string, size: number): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < input.length; i += size) {
    chunks.push(input.slice(i, i + size));
  }
  return chunks;
}
