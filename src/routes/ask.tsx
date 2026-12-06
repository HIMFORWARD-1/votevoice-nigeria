import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { answerFromFacts } from "@/content/facts";
import { t } from "@/content/ui";
import { Checking, inputClass, Listen, TRY_AGAIN, useMic, withTimeout } from "@/components/blocks";
import { HumanNote } from "@/components/facts-view";
import { askServer, type SourceRef } from "@/lib/civic.functions";
import { keepLocal } from "@/lib/local-records";
import { loadPack } from "@/lib/datasets";
import { useA11y, useMemory } from "@/lib/prefs";

export const Route = createFileRoute("/ask")({
  head: () => ({ meta: [{ title: "Ask VoteVoice | VoteVoice Nigeria" }] }),
  component: AskPage,
});

const REPORTS = ["wrong_fact", "hard_words", "took_a_side", "other"] as const;

function AskPage() {
  const [prefs] = useA11y();
  const [, update] = useMemory();
  const lang = prefs.lang;
  const [text, setText] = useState("");
  const [company, setCompany] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState("");
  const [asked, setAsked] = useState("");
  const [engine, setEngine] = useState("");
  const [sources, setSources] = useState<SourceRef[]>([]);
  const [thanks, setThanks] = useState(false);
  const [hearing, setHearing] = useState(false);
  const [micFail, setMicFail] = useState(false);
  const mic = useMic(
    setText,
    lang,
    (on) => {
      setHearing(on);
      if (on) setMicFail(false);
    },
    () => setMicFail(true),
  );
  const faq = loadPack().faq.slice(0, 6);

  async function submit(question: string) {
    setError("");
    setThanks(false);
    setPending(true);
    setAsked(question.trim());
    try {
      const result = await withTimeout(askServer({ data: { question, lang, company } }), 40000);
      if (!result.ok) {
        const local = answerFromFacts(question, lang);
        setAnswer(local.text);
        setEngine("saved");
        setSources([]);
        setError(
          result.error === "rate"
            ? "Please wait a minute and try again."
            : "That message was blocked. Try a short question with no links.",
        );
      } else {
        setAnswer(result.text);
        setEngine(result.engine);
        setSources(result.sources);
        keepLocal({
          kind: "event",
          event: result.abstained && result.topic === "gap" ? "ask_gap" : "ask",
          language: lang,
          topic: result.topic,
        });
        if (result.abstained) {
          update((current) => ({
            ...current,
            wrong: { ...current.wrong, gap: (current.wrong.gap ?? 0) + 0 },
          }));
        }
      }
    } catch (error) {
      if (error instanceof Error && error.message === "timeout") {
        setAnswer("");
        setError(TRY_AGAIN);
        return;
      }
      const local = answerFromFacts(question, lang);
      setAnswer(local.text);
      setEngine("saved");
      setSources([]);
      setError(t(lang, "offlineAi"));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <img
          src="/art/guide.jpg"
          alt=""
          className="art guide-bob h-16 w-16 rounded-full border border-line object-cover"
        />
        <h1 className="font-serif text-3xl">{t(lang, "askCta")}</h1>
      </div>
      <p data-read>{t(lang, "askHint")}</p>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void submit(text);
        }}
      >
        <label className="hp">
          {t(lang, "honeypot")}
          <input
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          Question
          <textarea
            className={`${inputClass} min-h-28`}
            value={text}
            maxLength={500}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="min-h-11 rounded-full bg-green px-4 font-semibold text-on-green disabled:opacity-70"
            disabled={pending}
          >
            {pending ? <Checking /> : t(lang, "send")}
          </button>
          <button
            type="button"
            className="min-h-11 rounded-full border border-line bg-card px-4 font-semibold"
            aria-label="Microphone"
            aria-pressed={hearing}
            disabled={!mic.allowed}
            onClick={mic.start}
          >
            {hearing ? t(lang, "micOn") : "Mic"}
          </button>
        </div>
        <p className="text-base font-semibold" role="status">
          {mic.allowed
            ? hearing
              ? t(lang, "micOn")
              : micFail
                ? "The microphone is not available on this phone or browser. Please type your question."
                : ""
            : t(lang, "micLimit")}
        </p>
      </form>
      <div className="flex flex-col gap-2">
        {faq.map((row) => {
          const q =
            lang === "pcm"
              ? row.pcm_draft
              : lang === "ha"
                ? row.ha
                : lang === "yo"
                  ? row.yo
                  : lang === "ig"
                    ? row.ig
                    : row.en;
          return (
            <button
              key={row.faq_id}
              type="button"
              className="min-h-11 rounded-card border border-line bg-sage px-3 text-left text-sm font-semibold disabled:opacity-70"
              disabled={pending}
              onClick={() => {
                setText(q);
                void submit(q);
              }}
            >
              {q}
            </button>
          );
        })}
      </div>
      {error ? (
        <p className="text-sm text-clay" role="alert">
          {error}
        </p>
      ) : null}
      {answer ? (
        <div className="flex flex-col gap-3">
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-green px-4 py-3 text-on-green">
            <p className="text-sm font-bold">{t(lang, "youLabel")}</p>
            <p className="whitespace-pre-wrap break-words">{asked}</p>
          </div>
          <article className="rounded-card border border-line bg-card p-4">
            <p className="text-sm font-bold text-green">{t(lang, "answerLabel")}</p>
            <p className="mt-1 leading-relaxed whitespace-pre-wrap" data-read>
              {answer}
            </p>
            {sources.length > 0 ? (
              <div className="mt-3 rounded-xl bg-sage p-3 text-sm">
                <p className="font-bold">Sources</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {sources.map((item) => (
                    <li key={item.id}>
                      <a
                        className="font-semibold text-green underline"
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="mt-3 text-sm font-semibold text-muted">
              {engine === "gemini" || engine === "saved-facts" || engine === "saved"
                ? t(lang, "basedOn")
                : ""}
            </p>
            <p className="mt-2 text-sm">{t(lang, "notRuling")}</p>
            <Listen text={answer} lang={lang} />
            <div className="mt-3 flex flex-wrap gap-2">
              {REPORTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="min-h-11 rounded-full border border-line px-3 text-sm font-semibold"
                  onClick={() => {
                    update((current) => ({
                      ...current,
                      wrong: { ...current.wrong, [item]: (current.wrong[item] ?? 0) + 1 },
                    }));
                    setThanks(true);
                  }}
                >
                  {t(lang, "reportWrong")}: {item.replaceAll("_", " ")}
                </button>
              ))}
            </div>
            {thanks ? <p className="mt-2 text-sm">{t(lang, "reportThanks")}</p> : null}
          </article>
        </div>
      ) : null}
      <HumanNote />
    </div>
  );
}
