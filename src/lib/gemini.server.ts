/**
 * Server-only Google Gemini client. The key is read from the GEMINI_API_KEY
 * environment variable and never leaves the server.
 *
 * Model order: the most capable model first, then lighter models. A model is
 * skipped on a 429 (quota), 404 (not available), 5xx, timeout or empty reply.
 */

const DEFAULT_MODELS = [
  "gemini-3.6-flash",
  "gemini-flash-lite-latest",
  "gemini-pro-latest",
  "gemini-3.1-pro-preview",
  "gemini-3-flash-preview",
];

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

export type GeminiReply = { text: string; model: string };

export type GeminiRequest = {
  system: string;
  prompt: string;
  /** Ask the model for JSON only. */
  json?: boolean;
  maxTokens?: number;
  temperature?: number;
  /** Try the fast flash models first (used for answers a person is waiting for). */
  fast?: boolean;
  /** Per-model timeout in milliseconds. */
  timeoutMs?: number;
};

export function geminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

export function geminiModels(): string[] {
  const custom = (process.env.GEMINI_MODELS ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter((item) => /^[a-z0-9.-]+$/i.test(item));
  return custom.length ? custom : DEFAULT_MODELS;
}

/** Models that recently returned 429/404 are skipped for a short while. */
const coolDown = new Map<string, number>();

function cooling(model: string): boolean {
  const until = coolDown.get(model);
  return until != null && until > Date.now();
}

export async function askGemini(req: GeminiRequest): Promise<GeminiReply | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const models = geminiModels();
  const ready = models.filter((model) => !cooling(model));
  const pool = ready.length ? ready : models;
  const order = req.fast
    ? [...pool.filter((m) => /flash/.test(m)), ...pool.filter((m) => !/flash/.test(m))]
    : pool;
  for (const model of order) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), req.timeoutMs ?? 14_000);
    try {
      const res = await fetch(`${ENDPOINT}/${model}:generateContent`, {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: req.system }] },
          contents: [{ role: "user", parts: [{ text: req.prompt }] }],
          generationConfig: {
            temperature: req.temperature ?? 0.2,
            maxOutputTokens: req.maxTokens ?? 700,
            thinkingConfig: { thinkingLevel: "low" },
            ...(req.json ? { responseMimeType: "application/json" } : {}),
          },
          safetySettings: [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" },
          ],
        }),
      });
      if (res.status === 429 || res.status === 404 || res.status === 403) {
        console.warn("gemini: model", model, "returned HTTP", res.status, "(resting it)");
        coolDown.set(model, Date.now() + (res.status === 429 ? 5 * 60_000 : 60 * 60_000));
        continue;
      }
      if (!res.ok) {
        console.warn("gemini: model", model, "returned HTTP", res.status);
        continue;
      }
      const body = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
      };
      const text = body.candidates?.[0]?.content?.parts
        ?.filter((part) => !part.thought)
        .map((part) => part.text ?? "")
        .join("")
        .trim();
      if (text) return { text, model };
      console.warn("gemini: model", model, "returned no text", JSON.stringify(body).slice(0, 300));
    } catch {
      /* timeout or network error: rest this model for two minutes and try the next one */
      console.warn("gemini: model", model, "failed or timed out");
      coolDown.set(model, Date.now() + 2 * 60_000);
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

/** Parse a JSON reply, tolerating code fences. */
export function parseJson<T>(text: string): T | null {
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}
