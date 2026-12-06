import { createServerFn } from "@tanstack/react-start";
import { answerFromFacts, DONT_KNOW, FACTS, SOURCE_LINE } from "@/content/facts";
import { BANNED_WORDS, CONFIRMED_FACTS, LANGUAGE_NAMES, NEUTRALITY_RULES, confirmedFactsText } from "@/content/ai-policy";
import { say, type Lang } from "@/content/lang";
import { reasonFor } from "@/content/reasons";
import { loadPack } from "@/lib/datasets";
import { askGemini, geminiConfigured, parseJson } from "@/lib/gemini.server";
import { allowRequest, cleanMessage, looksPolitical } from "@/lib/guard";
import { decide, type MatchDecision } from "@/lib/match";
import { rumourTopic, sanitizeRecord, type AnyRecord, type LiveStats } from "@/lib/records";
import { resultsClaim } from "@/lib/results-claim";
import { insertRecord, readInsights, storeConfigured } from "@/lib/store.server";

type Engine = "saved-facts" | "gemini";

const LANGS = new Set(["en", "pcm", "ig", "ha", "yo"]);

function asLang(value: unknown): Lang {
  return LANGS.has(String(value)) ? (value as Lang) : "en";
}

export type SourceRef = { id: string; label: string; url: string };

const INEC_URL = "https://www.inecnigeria.org";

function factSources(ids: string[], lang: Lang): SourceRef[] {
  const out: SourceRef[] = [];
  for (const id of ids) {
    const fact = FACTS.find((item) => item.id === id);
    if (fact) {
      out.push({ id, label: `${say(fact.title, lang)} (${fact.date})`, url: INEC_URL });
      continue;
    }
    const confirmed = CONFIRMED_FACTS.find((item) => item.id === id);
    if (confirmed) {
      const url = confirmed.source.startsWith("inecnigeria") ? INEC_URL : "https://www.inecnigeria.org/the-constitution/";
      out.push({ id, label: `${confirmed.text.split(". ")[0]} (${confirmed.source}, ${confirmed.date})`, url });
    }
  }
  return out;
}

function safeText(text: string): boolean {
  return !looksPolitical(text) && !BANNED_WORDS.test(text) && !/\bABSTAIN\b/.test(text);
}

function savedFactsText(): string {
  return FACTS.map((fact) => `[${fact.id}] ${fact.title.en}: ${fact.body.en} (Date: ${fact.date})`).join("\n");
}

async function log(record: AnyRecord): Promise<boolean> {
  const clean = sanitizeRecord(record);
  if (!clean) return false;
  return insertRecord(clean);
}

/** Server status, for the judges page and the About panel. No secrets. */
export const statusServer = createServerFn({ method: "GET" }).handler(async () => ({
  ai: geminiConfigured(),
  database: storeConfigured(),
}));

export const askServer = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { question?: unknown; lang?: unknown; company?: unknown };
    return { question: String(row.question ?? ""), lang: asLang(row.lang), company: String(row.company ?? "") };
  })
  .handler(async ({ data }) => {
    if (data.company) return { ok: false as const, error: "blocked" as const };
    if (!allowRequest("ask", 40)) return { ok: false as const, error: "rate" as const };
    const clean = cleanMessage(data.question, { allowLinks: false });
    if (!clean.ok) return { ok: false as const, error: clean.error };
    const lang = data.lang;
    const local = answerFromFacts(clean.text, lang);
    const base = {
      ok: true as const,
      topic: local.topic,
      source: say(SOURCE_LINE, lang),
    };

    if (local.political) {
      return { ...base, text: local.text, factIds: [], sources: [] as SourceRef[], abstained: true, engine: "saved-facts" as Engine, model: "" };
    }

    // 1. The question matches a saved fact: Gemini rewrites it simply in the chosen language. It may add a
    //    confirmed INEC notice (newer and more specific, e.g. dates or phone numbers), but nothing else.
    if (!local.abstained) {
      const matched = `[${local.factIds.join(", ") || "saved"}] ${local.text}`;
      const chat = await askGemini({
        system: `${NEUTRALITY_RULES}\n\nTask: answer the question in ${LANGUAGE_NAMES[lang]} using ONLY the FACTS. Start from the SAVED FACT. If a CONFIRMED INEC NOTICE answers the question more exactly (dates, places, phone numbers), use it, because it is newer. Maximum 90 words, simple words. Reply as JSON: {"answer": string, "fact_ids": string[]} where fact_ids lists every [id] you used.`,
        prompt: `Question: ${clean.text}\n\nSAVED FACT:\n${matched}\n\nCONFIRMED INEC NOTICES:\n${confirmedFactsText()}`,
        json: true,
        maxTokens: 700,
      });
      const parsed = chat ? parseJson<{ answer?: string; fact_ids?: string[] }>(chat.text) : null;
      const answer = (parsed?.answer ?? "").trim();
      const polished = answer && safeText(answer) ? answer : null;
      const known = new Set([...local.factIds, ...CONFIRMED_FACTS.map((f) => f.id)]);
      const used = (parsed?.fact_ids ?? []).filter((id) => known.has(id));
      const ids = polished ? [...new Set([...local.factIds, ...used])].slice(0, 4) : local.factIds;
      void log({ kind: "event", event: "ask", language: lang, topic: local.topic });
      return {
        ...base,
        text: polished ?? local.text,
        factIds: ids,
        sources: factSources(ids, lang),
        abstained: false,
        engine: (polished ? "gemini" : "saved-facts") as Engine,
        model: polished ? chat!.model : "",
      };
    }

    // 2. No close saved fact: Gemini may answer, grounded only on the saved facts and the confirmed INEC facts.
    const chat = await askGemini({
      system: `${NEUTRALITY_RULES}\n\nTask: answer the voter's question using ONLY the FACTS. Reply as JSON: {"abstain": boolean, "answer": string, "fact_ids": string[]}. Write "answer" in ${LANGUAGE_NAMES[lang]}, at most 90 words, simple words. "fact_ids" lists the [ids] you used. If the FACTS do not clearly answer, set abstain to true and answer to "".`,
      prompt: `Question: ${clean.text}\n\nFACTS (saved voter-education notes):\n${savedFactsText()}\n\nFACTS (confirmed INEC notices):\n${confirmedFactsText()}`,
      json: true,
      maxTokens: 700,
    });
    const parsed = chat ? parseJson<{ abstain?: boolean; answer?: string; fact_ids?: string[] }>(chat.text) : null;
    const known = new Set([...FACTS.map((f) => f.id), ...CONFIRMED_FACTS.map((f) => f.id)]);
    const ids = (parsed?.fact_ids ?? []).filter((id) => known.has(id)).slice(0, 3);
    const answer = (parsed?.answer ?? "").trim();
    if (parsed && !parsed.abstain && answer && ids.length > 0 && safeText(answer)) {
      void log({ kind: "event", event: "ask", language: lang, topic: "grounded" });
      return { ...base, text: answer, factIds: ids, sources: factSources(ids, lang), abstained: false, engine: "gemini" as Engine, model: chat!.model };
    }
    void log({ kind: "event", event: "ask_gap", language: lang, topic: "gap" });
    return { ...base, text: say(DONT_KNOW, lang), factIds: [], sources: [] as SourceRef[], abstained: true, engine: "saved-facts" as Engine, model: "" };
  });

export type RumourPayload = {
  decision: MatchDecision;
  reason: string;
  engine: Engine;
  model: string;
  resultsClaim: boolean;
  sources: SourceRef[];
  links: { host: string; official: boolean }[];
};

const RESULTS_REASON: Record<Lang, string> = {
  en: "Not verified. This message talks about election results or a winner. Only INEC declares election results. Check the polling unit sheets on irev.inecnigeria.org and INEC's announcements on inecnigeria.org.",
  pcm: "E never verify. This message dey talk about election result or who win. Na only INEC fit announce election result. Check polling unit sheet for irev.inecnigeria.org and INEC announcement for inecnigeria.org.",
  ig: "Akwadobeghị ya. Ozi a na-ekwu maka nsonaazụ ntuli aka ma ọ bụ onye meriri. Naanị INEC na-ekwupụta nsonaazụ ntuli aka. Lelee akwụkwọ nsonaazụ na irev.inecnigeria.org na ọkwa INEC na inecnigeria.org.",
  ha: "Ba a tabbatar ba. Wannan saƙo yana magana game da sakamakon zaɓe ko wanda ya ci. INEC kaɗai ke bayyana sakamakon zaɓe. Duba takardun sakamako a irev.inecnigeria.org da sanarwar INEC a inecnigeria.org.",
  yo: "A kò tíì jẹ́rìísí rẹ̀. Ìfiránṣẹ́ yìí ń sọ nípa èsì ìdìbò tàbí ẹni tó borí. INEC nìkan ló ń kéde èsì ìdìbò. Ṣàyẹ̀wò ìwé èsì lórí irev.inecnigeria.org àti ìkéde INEC lórí inecnigeria.org.",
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
    const lang = data.lang;
    const links = clean.links.map((link) => ({ host: link.host, official: link.official }));
    const unofficial = links.some((link) => !link.official);
    const decision = decide(clean.text, loadPack().claims);

    // Any claim that a result is out or someone has won: never judged, always "not verified".
    if (resultsClaim(clean.text)) {
      const held: MatchDecision = { ...decision, verdict: "not_sure", needsReview: true, reviewReason: "unverifiable" };
      void log({ kind: "rumour", topic: "results", verdict: "results_claim", language: lang, unofficial_link: unofficial });
      return {
        ok: true as const,
        decision: held,
        reason: RESULTS_REASON[lang],
        engine: "saved-facts" as Engine,
        model: "",
        resultsClaim: true,
        sources: factSources(["inec-only-declares"], lang),
        links,
      } satisfies { ok: true } & RumourPayload;
    }
    if (looksPolitical(clean.text)) return { ok: false as const, error: "politics" as const };

    const base = reasonFor(decision, lang);
    let final: MatchDecision = decision;
    let reason = base;
    let engine: Engine = "saved-facts";
    let model = "";
    let ids: string[] = [];

    const chat = await askGemini({
      system: `${NEUTRALITY_RULES}\n\nTask: a voter forwarded a message. Compare it ONLY with the FACTS and the NEAREST PRACTICE NOTE. Reply as JSON: {"verdict": "true" | "misleading" | "not_sure", "reason": string, "fact_ids": string[]}.\n- "true" only if the FACTS clearly support the message.\n- "misleading" only if the FACTS clearly contradict it.\n- otherwise "not_sure".\nWrite "reason" in ${LANGUAGE_NAMES[lang]}, at most 70 words, neutral, starting with what the official facts say. Never use the words fraud, rigged or fake result. "fact_ids" lists the [ids] used.`,
      prompt: `MESSAGE:\n${clean.text}\n\nFACTS (saved voter-education notes):\n${savedFactsText()}\n\nFACTS (confirmed INEC notices):\n${confirmedFactsText()}\n\nNEAREST PRACTICE NOTE (synthetic dataset, label "${decision.datasetLabel ?? "none"}", similarity ${Math.round(decision.confidence * 100)}%):\n${decision.claim?.text ?? "none"}`,
      json: true,
      maxTokens: 600,
    });
    const parsed = chat ? parseJson<{ verdict?: string; reason?: string; fact_ids?: string[] }>(chat.text) : null;
    const known = new Set([...FACTS.map((f) => f.id), ...CONFIRMED_FACTS.map((f) => f.id)]);
    if (parsed?.reason && safeText(parsed.reason)) {
      ids = (parsed.fact_ids ?? []).filter((id) => known.has(id)).slice(0, 3);
      const aiVerdict = parsed.verdict === "true" || parsed.verdict === "misleading" ? parsed.verdict : "not_sure";
      // A confident match in the practice pack keeps its verdict. Otherwise the AI verdict is used only when it cites a fact.
      if (decision.verdict === "not_sure" && aiVerdict !== "not_sure" && ids.length > 0) {
        final = { ...decision, verdict: aiVerdict, needsReview: true, reviewReason: "low_confidence" };
      }
      reason = parsed.reason.trim();
      engine = "gemini";
      model = chat!.model;
    }
    void log({ kind: "rumour", topic: rumourTopic(clean.text), verdict: final.verdict, language: lang, unofficial_link: unofficial });
    const payload: RumourPayload = {
      decision: final,
      reason,
      engine,
      model,
      resultsClaim: false,
      sources: ids.length ? factSources(ids, lang) : [{ id: "inec", label: "inecnigeria.org", url: INEC_URL }],
      links,
    };
    return { ok: true as const, ...payload };
  });

export type SheetSummary = {
  lang: Lang;
  lines: string[];
  flagged: number;
};

/** Plain-language explanation of a result-sheet check. Numbers in, words out. Never says who won. */
export const explainSheetServer = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { lines?: unknown; lang?: unknown; flagged?: unknown };
    const lines = Array.isArray(row.lines) ? row.lines.map((line) => String(line).slice(0, 200)).slice(0, 20) : [];
    return { lines, lang: asLang(row.lang), flagged: Number(row.flagged) || 0 };
  })
  .handler(async ({ data }) => {
    if (!allowRequest("explain", 30)) return { ok: false as const, error: "rate" as const };
    const chat = await askGemini({
      system: `${NEUTRALITY_RULES}\n\nTask: explain the result of an arithmetic check on a polling unit result sheet (Form EC8A) to an ordinary voter, in ${LANGUAGE_NAMES[data.lang]}. At most 80 words, 3 or 4 short sentences. Say which boxes need a second look and why, in simple words. Party names are only labels: do not mention who has more votes. If nothing is flagged, say the figures add up. End by saying this is a check for review only and only INEC declares results.`,
      prompt: `CHECK RESULTS (${data.flagged} flagged):\n${data.lines.join("\n")}`,
      maxTokens: 500,
    });
    if (chat && safeText(chat.text)) return { ok: true as const, text: chat.text, model: chat.model };
    return { ok: false as const, error: "unavailable" as const };
  });

/** Save one anonymous record. Returns where it was stored. */
export const recordServer = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }) => {
    if (!allowRequest("record", 60)) return { ok: false as const, stored: "none" as const };
    const clean = sanitizeRecord(data);
    if (!clean) return { ok: false as const, stored: "none" as const };
    const saved = await insertRecord(clean);
    return { ok: true as const, stored: saved ? ("database" as const) : ("none" as const) };
  });

/** Aggregated counts from the shared database, if one is connected. */
export const insightsServer = createServerFn({ method: "GET" }).handler(async (): Promise<{ stats: LiveStats | null; database: boolean }> => {
  if (!allowRequest("insights", 60)) return { stats: null, database: storeConfigured() };
  return { stats: await readInsights(90), database: storeConfigured() };
});

export const briefServer = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { numbers?: unknown; company?: unknown };
    return { numbers: String(row.numbers ?? "").slice(0, 4000), company: String(row.company ?? "") };
  })
  .handler(async ({ data }) => {
    if (data.company) return { ok: false as const, error: "blocked" as const };
    if (!allowRequest("brief", 6)) return { ok: false as const, error: "rate" as const };
    const chat = await askGemini({
      system: `${NEUTRALITY_RULES}\n\nTask: write a weekly brief of at most 140 words from NUMBERS only, for journalists, observers and voter-education teams. Plain English. Key trends, top rumour topics, information gaps, two suggested actions. No parties, no candidates, no vote totals, no claim that anything is confirmed. Start with the sentence: AI-generated summary, review before use. Say which figures are synthetic demo data and which are live counts.`,
      prompt: `NUMBERS:\n${data.numbers}`,
      maxTokens: 700,
    });
    if (!chat || !safeText(chat.text)) {
      return {
        ok: true as const,
        text: "AI-generated summary, review before use. The AI service is not available right now, so this brief was not written. Please use the charts above.",
        engine: "saved-facts" as const,
      };
    }
    return { ok: true as const, text: chat.text, engine: "gemini" as const, model: chat.model };
  });

export function channelReply(text: string, lang: Lang): { reply: string } {
  const clean = cleanMessage(text, { allowLinks: true });
  if (!clean.ok) {
    return { reply: "Message blocked. Send a short question with no script. Max 500 characters." };
  }
  if (resultsClaim(clean.text)) {
    return { reply: "Not verified. Only INEC declares election results. Check irev.inecnigeria.org and inecnigeria.org." };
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
      reply: `${label}. ${reasonFor(decision, lang)} Source: practice pack and saved notes.${extra} inecnigeria.org`.slice(0, 320),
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
