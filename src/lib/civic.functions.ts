import { createServerFn } from "@tanstack/react-start";
import { answerFromFacts, DONT_KNOW, FACTS } from "@/content/facts";
import {
  BANNED_WORDS,
  CONFIRMED_FACTS,
  LANGUAGE_NAMES,
  NEUTRALITY_RULES,
  confirmedFactsText,
} from "@/content/ai-policy";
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
      const url = confirmed.source.startsWith("inecnigeria")
        ? INEC_URL
        : "https://www.inecnigeria.org/the-constitution/";
      out.push({
        id,
        label: `${confirmed.text.split(". ")[0]} (${confirmed.source}, ${confirmed.date})`,
        url,
      });
    }
  }
  return out;
}

function safeText(text: string): boolean {
  return !looksPolitical(text) && !BANNED_WORDS.test(text) && !/\bABSTAIN\b/.test(text);
}

function savedFactsText(): string {
  return FACTS.map(
    (fact) => `[${fact.id}] ${fact.title.en}: ${fact.body.en} (Date: ${fact.date})`,
  ).join("\n");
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

function factsForPrompt(lang: Lang): string {
  return FACTS.map((fact) => {
    const local =
      lang === "en" ? "" : `\n    Saved wording in ${LANGUAGE_NAMES[lang]}: ${fact.body[lang]}`;
    return `[${fact.id}] ${fact.title.en}: ${fact.body.en}${local}`;
  }).join("\n");
}

const ASK_TASK = (
  lang: Lang,
  linkNote: string,
) => `Task: a voter typed a question or pasted a message. First work out what they really want to know (their intent). Then answer THAT question, and only that question. Use the FACTS below (saved voter-education notes and confirmed INEC notices) as your primary authoritative source whenever they apply.

How to answer:
- Answer exactly what was asked, as one coherent reply. Use only the facts that apply. Never add facts that were not asked about: for example, do not add opening hours to a question about the election date, and do not add registration transfer to a question about the polling unit. Example: "How do I vote" gets the voting steps (accreditation with the PVC and the BVAS device, receive the ballot, mark it with the thumb in private, fold it, drop it in the box, stay to watch the count if you wish), not card replacement or registration.
- Write 3 to 6 short sentences, or a short list of steps with each step on its own line starting "1.", "2." and so on. Plain words for a first-time voter. Finish every sentence. Never cut off.
- Write the answer in ${LANGUAGE_NAMES[lang]}, including any "Yes" or "No" at the start. Keep INEC, PVC, BVAS and web addresses as they are. Where a "Saved wording" line exists for this language, follow its words.
- Copy dates, times, places and phone numbers exactly from the FACTS. Never invent any date, rule, figure, phone number or link.
- If the question is about when results come out or who announces them: explain that ballots are counted at the polling unit, a result sheet is posted there, and only INEC declares results (polling unit sheets are on irev.inecnigeria.org). Say that these notes give no date for the announcement and point to inecnigeria.org. Do not abstain.
- If the question is NOT about voting, elections, voter registration, or Nigerian civic/INEC rules, set "abstain" to true and "answer" to "".
- If the question IS a genuine, non-partisan question about Nigerian voting, voter eligibility, electoral law, or INEC procedure that the FACTS do not directly cover (for example: whether prisoners/inmates can vote, diaspora voting, using NIN instead of PVC, or what happens if BVAS cannot read a fingerprint), answer it accurately and neutrally in 2 to 4 plain sentences in ${LANGUAGE_NAMES[lang]}, set "general_civic" to true and "fact_ids" to [], do not invent dates or phone numbers, and end by reminding the voter to confirm current rules at inecnigeria.org.
- If the question can be answered yes or no, start with the direct answer ("Yes." or "No.") and then give the reason from the FACTS.
- If the person asks who to vote for, or who will win, set "abstain" to true.
- If the person pasted a forwarded message or a claim, say plainly whether the FACTS support it, contradict it, or cannot check it. Never call a message "fake" and never give a ruling. Tell them to confirm on inecnigeria.org.${linkNote}
Reply as JSON only: {"abstain": boolean, "answer": string, "fact_ids": string[], "general_civic": boolean} where fact_ids lists the [ids] you used from FACTS (or [] when general_civic is true).`;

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
    if (!allowRequest("ask", 40)) return { ok: false as const, error: "rate" as const };
    const clean = cleanMessage(data.question, { allowLinks: true });
    if (!clean.ok) return { ok: false as const, error: clean.error };
    const lang = data.lang;
    const unofficial = clean.links.filter((link) => !link.official).map((link) => link.host);
    const local = answerFromFacts(clean.text, lang);
    const base = { ok: true as const, topic: local.topic };
    const refuse = (text: string, topic: string, ids: string[], abstained: boolean) => ({
      ...base,
      topic,
      text,
      factIds: ids,
      sources: factSources(ids, lang),
      abstained,
      engine: "saved-facts" as Engine,
      model: "",
    });

    if (local.political) return refuse(local.text, "politics", [], true);
    // A message that says a result is out or that someone won is never judged.
    if (resultsClaim(clean.text)) {
      void log({ kind: "event", event: "ask", language: lang, topic: "results" });
      return refuse(RESULTS_REASON[lang], "results", ["inec-only-declares"], false);
    }

    const linkNote = unofficial.length
      ? `\n- The message contains an unofficial link (${unofficial.join(", ")}). Warn the person not to open it and not to pay anyone.`
      : "";
    const known = new Set([...FACTS.map((f) => f.id), ...CONFIRMED_FACTS.map((f) => f.id)]);
    const request = {
      system: `${NEUTRALITY_RULES}\n\n${ASK_TASK(lang, linkNote)}`,
      prompt: `Question or message: ${clean.text}\n\nFACTS (saved voter-education notes):\n${factsForPrompt(lang)}\n\nFACTS (confirmed INEC notices, newer and more exact than the saved notes for dates and contacts):\n${confirmedFactsText()}`,
      json: true,
      maxTokens: 1500,
      temperature: 0.1,
      timeoutMs: 10_000,
      fast: true,
    };
    type AskJson = {
      abstain?: boolean;
      answer?: string;
      fact_ids?: string[];
      general_civic?: boolean;
    };
    let parsed: AskJson | null = null;
    let chat: Awaited<ReturnType<typeof askGemini>> = null;
    // Up to two tries: a reply that is not valid JSON, has no grounded fact or general_civic flag, or breaks a rule is asked for again.
    for (let attempt = 0; attempt < 2; attempt++) {
      chat = await askGemini(request);
      parsed = chat ? parseJson<AskJson>(chat.text) : null;
      const hasKnownId = (parsed?.fact_ids ?? []).some((id) => known.has(id));
      const ok =
        parsed &&
        (parsed.abstain ||
          ((parsed.answer ?? "").trim() &&
            (hasKnownId || Boolean(parsed.general_civic)) &&
            safeText(parsed.answer ?? "")));
      if (ok || !chat) break;
    }
    if (!parsed || (!parsed.abstain && !(parsed.answer ?? "").trim())) {
      console.warn(
        "ask: AI reply unusable",
        chat
          ? `bad JSON from ${chat.model}: ${chat.text.slice(0, 160)}`
          : "no reply from any model",
      );
    } else if (!parsed.abstain && !safeText(parsed.answer ?? "")) {
      console.warn("ask: AI reply dropped by the safety words filter");
    }
    const ids = [...new Set((parsed?.fact_ids ?? []).filter((id) => known.has(id)))].slice(0, 4);
    const answer = (parsed?.answer ?? "").trim();
    if (
      parsed &&
      !parsed.abstain &&
      answer &&
      (ids.length > 0 || Boolean(parsed.general_civic)) &&
      safeText(answer)
    ) {
      const topic =
        ids.length > 0 ? (FACTS.find((f) => f.id === ids[0])?.topic ?? "grounded") : "civic";
      const sources =
        ids.length > 0
          ? factSources(ids, lang)
          : [
              {
                id: "general-civic",
                label: "General Nigerian electoral guidance — confirm at inecnigeria.org",
                url: INEC_URL,
              },
            ];
      void log({ kind: "event", event: "ask", language: lang, topic });
      return {
        ...base,
        topic,
        text: answer,
        factIds: ids,
        sources,
        abstained: false,
        engine: "gemini" as Engine,
        model: chat!.model,
      };
    }
    if (parsed?.abstain) {
      void log({ kind: "event", event: "ask_gap", language: lang, topic: "gap" });
      return refuse(say(DONT_KNOW, lang), "gap", [], true);
    }
    // The AI did not answer (limit, network or an unusable reply): the single best saved fact, in full.
    void log({
      kind: "event",
      event: local.abstained ? "ask_gap" : "ask",
      language: lang,
      topic: local.topic,
    });
    return refuse(local.text, local.topic, local.factIds, local.abstained);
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
    return {
      text: String(row.text ?? ""),
      lang: asLang(row.lang),
      company: String(row.company ?? ""),
    };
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
      const held: MatchDecision = {
        ...decision,
        verdict: "not_sure",
        needsReview: true,
        reviewReason: "unverifiable",
      };
      void log({
        kind: "rumour",
        topic: "results",
        verdict: "results_claim",
        language: lang,
        unofficial_link: unofficial,
      });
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
    const parsed = chat
      ? parseJson<{ verdict?: string; reason?: string; fact_ids?: string[] }>(chat.text)
      : null;
    const known = new Set([...FACTS.map((f) => f.id), ...CONFIRMED_FACTS.map((f) => f.id)]);
    if (parsed?.reason && safeText(parsed.reason)) {
      ids = (parsed.fact_ids ?? []).filter((id) => known.has(id)).slice(0, 3);
      const aiVerdict =
        parsed.verdict === "true" || parsed.verdict === "misleading" ? parsed.verdict : "not_sure";
      // A confident match in the practice pack keeps its verdict. Otherwise the AI verdict is used only when it cites a fact.
      if (decision.verdict === "not_sure" && aiVerdict !== "not_sure" && ids.length > 0) {
        final = {
          ...decision,
          verdict: aiVerdict,
          needsReview: true,
          reviewReason: "low_confidence",
        };
      }
      reason = parsed.reason.trim();
      engine = "gemini";
      model = chat!.model;
    }
    void log({
      kind: "rumour",
      topic: rumourTopic(clean.text),
      verdict: final.verdict,
      language: lang,
      unofficial_link: unofficial,
    });
    const payload: RumourPayload = {
      decision: final,
      reason,
      engine,
      model,
      resultsClaim: false,
      sources: ids.length
        ? factSources(ids, lang)
        : [{ id: "inec", label: "inecnigeria.org", url: INEC_URL }],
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
    const lines = Array.isArray(row.lines)
      ? row.lines.map((line) => String(line).slice(0, 200)).slice(0, 20)
      : [];
    return { lines, lang: asLang(row.lang), flagged: Number(row.flagged) || 0 };
  })
  .handler(async ({ data }) => {
    if (!allowRequest("explain", 30)) return { ok: false as const, error: "rate" as const };
    const chat = await askGemini({
      system: `${NEUTRALITY_RULES}\n\nTask: explain the result of an arithmetic check on a polling unit result sheet (Form EC8A) to an ordinary voter, in ${LANGUAGE_NAMES[data.lang]}. At most 80 words, 3 or 4 short sentences. Say which boxes need a second look and why, in simple words. Party names are only labels: do not mention who has more votes. If nothing is flagged, say the figures add up. End by saying this is a check for review only and only INEC declares results.`,
      prompt: `CHECK RESULTS (${data.flagged} flagged):\n${data.lines.join("\n")}`,
      maxTokens: 500,
    });
    if (chat && safeText(chat.text))
      return { ok: true as const, text: chat.text, model: chat.model };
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
export const insightsServer = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ stats: LiveStats | null; database: boolean }> => {
    if (!allowRequest("insights", 60)) return { stats: null, database: storeConfigured() };
    return { stats: await readInsights(90), database: storeConfigured() };
  },
);

export const briefServer = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { numbers?: unknown; company?: unknown };
    return {
      numbers: String(row.numbers ?? "").slice(0, 4000),
      company: String(row.company ?? ""),
    };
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
