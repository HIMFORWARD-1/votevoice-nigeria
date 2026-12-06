import { createServerFn } from "@tanstack/react-start";
import { answerFromFacts, SOURCE_LINE } from "@/content/facts";
import { say, type Lang } from "@/content/lang";
import { reasonFor } from "@/content/reasons";
import { loadPack } from "@/lib/datasets";
import { allowRequest, cleanMessage, looksPolitical } from "@/lib/guard";
import { decide, type MatchDecision } from "@/lib/match";

type Engine = "saved-facts" | "gemini" | "server-model";

const LANGS = new Set(["en", "pcm", "ig", "ha", "yo"]);

function asLang(value: unknown): Lang {
  return LANGS.has(String(value)) ? (value as Lang) : "en";
}

type Chat = { text: string; engine: Engine };

async function complete(system: string, user: string): Promise<Chat | null> {
  const gemini = process.env.GEMINI_API_KEY;
  if (gemini) {
    try {
      const res = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": gemini },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: `${system}\n\n${user}` }] }],
            generationConfig: { maxOutputTokens: 280, temperature: 0.2 },
          }),
        },
      );
      if (res.ok) {
        const body = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = body.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim();
        if (text) return { text, engine: "gemini" };
      }
    } catch {
      /* fall through */
    }
  }
  const xai = process.env.XAI_API_KEY;
  if (xai) {
    try {
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${xai}` },
        body: JSON.stringify({
          model: "grok-4.5",
          max_tokens: 280,
          temperature: 0.2,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        }),
      });
      if (res.ok) {
        const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
        const text = body.choices?.[0]?.message?.content?.trim();
        if (text) return { text, engine: "server-model" };
      }
    } catch {
      /* fall through */
    }
  }
  return null;
}

const SYSTEM = `You are VoteVoice Nigeria, a neutral voter-education helper.
Rewrite ONLY the facts you are given, in the language requested.
Use simple words. Maximum 80 words.
Do not add steps, dates, phone numbers, places, parties, or candidates.
Do not predict or announce results. Do not say you are official or approved.
If the facts do not answer the question, reply with exactly ABSTAIN.`;

function safeText(text: string): boolean {
  return !looksPolitical(text) && !/\b(winner|vote count|official ruling|approved by)\b/i.test(text);
}

export const askServer = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { question?: unknown; lang?: unknown; company?: unknown };
    return {
      question: String(row.question ?? ""),
      lang: asLang(row.lang),
      company: String(row.company ?? ""),
    };
  })
  .handler(async ({ data }) => {
    if (data.company) return { ok: false as const, error: "blocked" as const };
    if (!allowRequest("ask", 40)) {
      return { ok: false as const, error: "rate" as const };
    }
    const clean = cleanMessage(data.question, { allowLinks: false });
    if (!clean.ok) return { ok: false as const, error: clean.error };
    const local = answerFromFacts(clean.text, data.lang);
    if (local.abstained) {
      return {
        ok: true as const,
        text: local.text,
        factIds: local.factIds,
        topic: local.topic,
        abstained: true,
        engine: "saved-facts" as const,
        source: say(SOURCE_LINE, data.lang),
      };
    }
    const chat = await complete(
      SYSTEM,
      `Language: ${data.lang}\nQuestion: ${clean.text}\nFACTS:\n${local.text}`,
    );
    const polished = chat && !/ABSTAIN/i.test(chat.text) && safeText(chat.text) ? chat.text : null;
    return {
      ok: true as const,
      text: polished ?? local.text,
      factIds: local.factIds,
      topic: local.topic,
      abstained: false,
      engine: polished ? chat!.engine : ("saved-facts" as const),
      source: say(SOURCE_LINE, data.lang),
    };
  });

export type RumourPayload = {
  decision: MatchDecision;
  reason: string;
  engine: Engine;
  links: { host: string; official: boolean }[];
};

export const rumourServer = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { text?: unknown; lang?: unknown; company?: unknown };
    return { text: String(row.text ?? ""), lang: asLang(row.lang), company: String(row.company ?? "") };
  })
  .handler(async ({ data }) => {
    if (data.company) return { ok: false as const, error: "blocked" as const };
    if (!allowRequest("rumour", 40)) return { ok: false as const, error: "rate" as const };
    const clean = cleanMessage(data.text, { allowLinks: true });
    if (!clean.ok) return { ok: false as const, error: clean.error };
    if (looksPolitical(clean.text)) {
      return { ok: false as const, error: "politics" as const };
    }
    const decision = decide(clean.text, loadPack().claims);
    const base = reasonFor(decision, data.lang);
    const chat = await complete(
      "Translate the NOTE into the requested language. Do not change the meaning. Do not add a verdict. Do not name any party or candidate. Maximum 70 words. Output only the translation.",
      `Language: ${data.lang}\nNOTE:\n${base}`,
    );
    const reason = chat && safeText(chat.text) ? chat.text : base;
    const payload: RumourPayload = {
      decision,
      reason,
      engine: chat && safeText(chat.text) ? chat.engine : "saved-facts",
      links: clean.links.map((link) => ({ host: link.host, official: link.official })),
    };
    return { ok: true as const, ...payload };
  });

export const briefServer = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { numbers?: unknown; company?: unknown };
    return { numbers: String(row.numbers ?? "").slice(0, 4000), company: String(row.company ?? "") };
  })
  .handler(async ({ data }) => {
    if (data.company) return { ok: false as const, error: "blocked" as const };
    if (!allowRequest("brief", 4)) return { ok: false as const, error: "rate" as const };
    const chat = await complete(
      "Write a weekly brief of at most 120 words from NUMBERS only. Plain English. No parties, no candidates, no vote totals, no claim that anything is confirmed. Start with the sentence: AI-generated summary, review before use. Mention that the figures are synthetic demo data.",
      `NUMBERS:\n${data.numbers}`,
    );
    if (!chat) {
      return {
        ok: true as const,
        text: "AI-generated summary, review before use. The server model is unavailable, so this brief was not written. Use the charts, which are synthetic demo data.",
        engine: "saved-facts" as const,
      };
    }
    return { ok: true as const, text: chat.text, engine: chat.engine };
  });

export function channelReply(text: string, lang: Lang): { reply: string } {
  const clean = cleanMessage(text, { allowLinks: true });
  if (!clean.ok) {
    return { reply: "Message blocked. Send a short question with no script. Max 500 characters." };
  }
  if (looksPolitical(clean.text)) {
    return { reply: "VoteVoice does not take sides or predict results. Check inecnigeria.org." };
  }
  const rumourLike = clean.text.length > 80 || clean.links.length > 0 || /breaking|share|forward|stay at home/i.test(clean.text);
  if (rumourLike) {
    const decision = decide(clean.text, loadPack().claims);
    const label =
      decision.verdict === "true" ? "True (not a ruling)" : decision.verdict === "misleading" ? "Misleading (not a ruling)" : "Not sure - verify";
    const extra = clean.links.some((link) => !link.official) ? " Unofficial link. Do not open or pay." : "";
    return {
      reply: `${label}. ${reasonFor(decision, lang)} Source: synthetic pack + saved notes.${extra} inecnigeria.org`.slice(0, 320),
    };
  }
  const local = answerFromFacts(clean.text, lang);
  return { reply: `${local.text} ${say(SOURCE_LINE, lang)}`.replace(/\s+/g, " ").slice(0, 320) };
}

export const channelServer = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { text?: unknown; lang?: unknown; company?: unknown };
    return { text: String(row.text ?? ""), lang: asLang(row.lang), company: String(row.company ?? "") };
  })
  .handler(async ({ data }) => {
    if (data.company) return { ok: false as const, error: "blocked" as const };
    if (!allowRequest("channel", 40)) return { ok: false as const, error: "rate" as const };
    return { ok: true as const, ...channelReply(data.text, data.lang) };
  });
