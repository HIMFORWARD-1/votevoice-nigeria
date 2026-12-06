import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { t } from "@/content/ui";
import { ONLY_INEC } from "@/content/inec-notes";
import { reasonFor, VERDICT_WORD } from "@/content/reasons";
import { p, say, type Lang, type Pack } from "@/content/lang";
import { Checking, inputClass, Listen, TRY_AGAIN, withTimeout } from "@/components/blocks";
import { HumanNote } from "@/components/facts-view";
import { rumourServer, type SourceRef } from "@/lib/civic.functions";
import { keepLocal } from "@/lib/local-records";
import { rumourTopic } from "@/lib/records";
import { resultsClaim } from "@/lib/results-claim";
import { findLinks } from "@/lib/guard";
import { decide, type MatchDecision } from "@/lib/match";
import { loadPack } from "@/lib/datasets";
import { useA11y, useMemory } from "@/lib/prefs";

export const Route = createFileRoute("/rumour")({
  head: () => ({ meta: [{ title: "Check a rumour | VoteVoice Nigeria" }] }),
  component: RumourPage,
});

const SAMPLES: { tag: string; lang: Lang; text: string }[] = [
  { tag: "English", lang: "en", text: "Materials for Osun LGA-1 arrived two hours late according to the observer group." },
  { tag: "English", lang: "en", text: "BREAKING: the new voting app has been cancelled, stay at home." },
  { tag: "English", lang: "en", text: "Final result is out, Party X has won the presidential election. Forward to everyone." },
  { tag: "English", lang: "en", text: "PVC collection has ended. You can no longer collect your card after 7 December." },
  { tag: "Pidgin", lang: "pcm", text: "BREAKING: the new voting app don cancel, stay at home." },
  { tag: "Igbo", lang: "ig", text: "BREAKING: the new voting app akagbuola, stay at home." },
  { tag: "Hausa", lang: "ha", text: "BREAKING: the new voting app an soke, stay at home." },
  { tag: "Yoruba", lang: "yo", text: "BREAKING: the new voting app ti fagile, stay at home." },
];

const CANCEL_NOTE = p(
  "Nearest saved note: BREAKING: the new voting app has been cancelled, stay at home.",
  "Nearest saved note: BREAKING: the new voting app don cancel, stay for house.",
  "Ndetu kacha nso: Ihe mberede — ngwa ịtụ vootu ọhụrụ akagbuola, nọrọ n'ụlọ.",
  "Bayani mafi kusa: LABARI — sabuwar manhajar zaɓe an soke ta, zauna a gida.",
  "Àkọsílẹ̀ tó súnmọ́ jù: ÌKÌLỌ̀ — ohun èlò ìdìbò tuntun ti fagilé, dúró sílé.",
);

const OSUN_NOTE = p(
  "Nearest saved note: Materials for Osun LGA-1 arrived two hours late according to the observer group.",
  "Nearest saved note: Materials for Osun LGA-1 come two hours late. Na so the observer group talk.",
  "Ndetu kacha nso: Ihe e ji arụ ọrụ maka Osun LGA-1 rutere awa abụọ n'oge, dị ka otu ndị na-ekiri si kwuo.",
  "Bayani mafi kusa: Kayan aiki na Osun LGA-1 sun jinkirta awanni biyu, a cewar ƙungiyar masu lura.",
  "Àkọsílẹ̀ tó súnmọ́ jù: Àwọn ohun èlò fún Osun LGA-1 pẹ̀ tọ́jọ́ ní wákàtí méjì, gẹ́gẹ́ bí ẹgbẹ́ aláwòkàn ṣe sọ.",
);

const OTHER_NOTE = p(
  "Nearest saved note is in the practice pack. It is not a ruling.",
  "Nearest saved note dey for the practice pack. E no be ruling.",
  "Ndetu kacha nso nọ n'ime ngwugwu mmegafe. Ọ bụghị mkpebi.",
  "Bayani mafi kusa yana cikin fakiti na atisaye. Ba hukunci ba ne.",
  "Àkọsílẹ̀ tó súnmọ́ jù wà nínú àkójọ àdánwò. Kì í ṣe ìdájọ́.",
);

const NOT_VERIFIED = p("Not verified", "E never verify", "Akwadobeghị ya", "Ba a tabbatar ba", "A kò tíì jẹ́rìísí");
const SOURCES_WORD = p("Sources", "Sources", "Isi mmalite", "Tushe", "Orísun");

const EVIDENCE_WORD = p("Evidence", "Evidence", "Ihe akaebe", "Shaida", "Ẹ̀rí");

function evidenceLine(claimText: string, answerLang: Lang): string {
  if (/voting app has been cancelled, stay at home/i.test(claimText)) return say(CANCEL_NOTE, answerLang);
  if (/Materials for Osun LGA-1 arrived two hours late/i.test(claimText)) return say(OSUN_NOTE, answerLang);
  if (answerLang === "en") return claimText;
  return say(OTHER_NOTE, answerLang);
}

type View = {
  decision: MatchDecision;
  reason: string;
  links: { host: string; official: boolean }[];
  engine: string;
  model: string;
  confirmed: boolean;
  answerLang: Lang;
  resultsClaim: boolean;
  sources: SourceRef[];
};

const AI_CHECKED: Pack = p(
  "Checked against confirmed INEC facts",
  "We check am against INEC confirmed facts",
  "Enyochara ya na eziokwu INEC kwadoro",
  "An duba shi da tabbatattun bayanan INEC",
  "A ṣàyẹ̀wò rẹ̀ pẹ̀lú òtítọ́ INEC tí a jẹ́rìísí",
);
const FOR_REVIEW: Pack = p("for review", "make person review am", "maka nyocha", "don dubawa", "fún àyẹ̀wò");

function RumourPage() {
  const [prefs] = useA11y();
  const [, update] = useMemory();
  const lang = prefs.lang;
  const [text, setText] = useState("");
  const [company, setCompany] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState<View | null>(null);

  function queue(decision: MatchDecision, raw: string) {
    if (!decision.needsReview) return;
    update((current) => {
      if (current.reviews.some((item) => item.text === raw && item.status === "open")) return current;
      return {
        ...current,
        reviews: [
          {
            id: `rv-${Date.now()}`,
            text: raw.slice(0, 500),
            suggested: decision.datasetLabel ?? "unverifiable",
            claimId: decision.claim?.claim_id ?? null,
            harm: decision.harm,
            confidence: decision.confidence,
            status: "open",
            at: new Date().toISOString(),
          },
          ...current.reviews,
        ],
      };
    });
  }

  async function submit(raw: string) {
    const answerLang = SAMPLES.find((sample) => sample.text === raw.trim())?.lang ?? lang;
    setError("");
    setPending(true);
    const links = findLinks(raw).map((link) => ({ host: link.host, official: link.official }));
    try {
      const result = await withTimeout(rumourServer({ data: { text: raw, lang: answerLang, company } }));
      if (!result.ok) {
        if (result.error === "politics") setError(t(lang, "notRuling"));
        else setError(result.error === "rate" ? "Please wait a minute." : "That message was blocked.");
        const decision = decide(raw, loadPack().claims);
        setView({ decision, reason: reasonFor(decision, answerLang), links, engine: "saved-facts", model: "", confirmed: false, answerLang, resultsClaim: resultsClaim(raw), sources: [] });
        queue(decision, raw);
      } else {
        const sampled = SAMPLES.some((sample) => sample.text === raw.trim() && sample.lang !== "en");
        setView({
          decision: result.decision,
          reason: sampled ? reasonFor(result.decision, answerLang) : result.reason,
          links: result.links,
          engine: sampled ? "saved-facts" : result.engine,
          model: result.model,
          confirmed: false,
          answerLang,
          resultsClaim: result.resultsClaim,
          sources: result.sources,
        });
        keepLocal({
          kind: "rumour",
          topic: result.resultsClaim ? "results" : rumourTopic(raw),
          verdict: result.resultsClaim ? "results_claim" : result.decision.verdict,
          language: answerLang,
          unofficial_link: result.links.some((link) => !link.official),
        });
        queue(result.decision, raw);
      }
    } catch (error) {
      if (error instanceof Error && error.message === "timeout") {
        setView(null);
        setError(TRY_AGAIN);
        return;
      }
      const decision = decide(raw, loadPack().claims);
      setView({ decision, reason: reasonFor(decision, answerLang), links, engine: "saved-facts", model: "", confirmed: false, answerLang, resultsClaim: resultsClaim(raw), sources: [] });
      queue(decision, raw);
      setError(t(lang, "offlineAi"));
    } finally {
      setPending(false);
    }
  }

  const share = view
    ? `VoteVoice Nigeria (demo, not a ruling): ${say(VERDICT_WORD[view.confirmed && view.decision.datasetLabel === "false" ? "not_sure" : view.decision.verdict], view.answerLang)}. ${view.reason} Confirm: https://www.inecnigeria.org`
    : "";

  const aiChecked = view != null && view.engine === "gemini" && !view.resultsClaim;
  return (
    <div className="flex flex-col gap-4">
      <figure>
        <img src="/intro/rumour.jpg" alt="" className="art rumour-bob h-64 w-full rounded-card object-cover" />
        <figcaption className="mt-2 text-lg font-bold leading-snug">
          {say(
            p(
              "Two people whisper. The phone shows a wild story. Check it before you share it.",
              "Two people dey whisper. Phone show wild story. Check am before you share am.",
              "Mmadụ abụọ na-ada ntị. Ekwentị na-egosi akụkọ dị ịtụnanya. Lelee ya tupu i kesaa ya.",
              "Mutane biyu suna rada. Waya tana nuna labari mai ban mamaki. Duba shi kafin ka raba shi.",
              "Ènìyàn méjì ń sọ̀rọ̀ ní ìkọ̀kọ̀. Fóònù fi ìròyìn àjèjì hàn. Ṣàyẹ̀wò ẹ́ kí o tó pín in.",
            ),
            lang,
          )}
        </figcaption>
      </figure>
      <h1 className="font-serif text-3xl">{t(lang, "rumourCta")}</h1>
      <p className="rounded-card border-2 border-green bg-sage p-4 text-lg font-black leading-snug text-green" role="note">
        {say(ONLY_INEC, lang)}
      </p>
      <p data-read>{t(lang, "rumourHint")}</p>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void submit(text);
        }}
      >
        <label className="hp">
          {t(lang, "honeypot")}
          <input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
        </label>
        <textarea className={`${inputClass} min-h-32`} value={text} maxLength={500} aria-label={t(lang, "rumourCta")} onChange={(event) => setText(event.target.value)} />
        <button type="submit" className="min-h-11 rounded-full bg-green px-4 font-semibold text-on-green disabled:opacity-70" disabled={pending}>
          {pending ? <Checking /> : t(lang, "rumourCta")}
        </button>
      </form>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold">{t(lang, "samples")}</p>
        {SAMPLES.map((sample) => (
          <button key={sample.text} type="button" className="min-h-11 rounded-card border border-line bg-card px-3 text-left text-sm" disabled={pending} onClick={() => { setText(sample.text); setView(null); setError(""); }}>
            <span className="font-bold">{sample.tag}. </span>
            {sample.text}
          </button>
        ))}
      </div>
      {error ? <p className="text-sm text-clay" role="alert">{error}</p> : null}
      {view ? (
        <article className="rounded-card border border-line bg-card p-4">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">
            {aiChecked ? say(AI_CHECKED, view.answerLang) : t(lang, "demoData")}
          </p>
          <h2 className="mt-1 font-serif text-2xl">
            {view.resultsClaim
              ? say(NOT_VERIFIED, view.answerLang)
              : view.confirmed && view.decision.datasetLabel === "false"
              ? "Suggestion kept. Still not a ruling."
              : aiChecked && view.decision.verdict !== "not_sure"
                ? `${say(VERDICT_WORD[view.decision.verdict], view.answerLang)} · ${say(FOR_REVIEW, view.answerLang)}`
                : view.decision.needsReview
                ? t(view.answerLang, "reviewFirst")
                : say(VERDICT_WORD[view.decision.verdict], view.answerLang)}
          </h2>
          <p className="mt-2 leading-relaxed">{view.reason}</p>
          <p className="mt-2 text-sm">{t(view.answerLang, "notRuling")}</p>
          <p className="mt-2 font-semibold leading-relaxed">{say(ONLY_INEC, view.answerLang)}</p>
          {view.decision.claim ? (
            <p className="mt-2 text-sm text-muted">
              Practice-pack match {Math.round(view.decision.confidence * 100)}%. Harm rank {view.decision.harm}. Nearest synthetic claim{" "}
              {view.decision.claim.claim_id} ({view.decision.datasetLabel}).
            </p>
          ) : null}
          {view.decision.claim ? (
            <p className="mt-2 text-sm">
              {say(EVIDENCE_WORD, view.answerLang)}: {evidenceLine(view.decision.claim.text, view.answerLang)}
            </p>
          ) : null}
          {view.sources.length > 0 ? (
            <div className="mt-3 rounded-xl bg-sage p-3 text-sm">
              <p className="font-bold">{say(SOURCES_WORD, view.answerLang)}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {view.sources.map((item) => (
                  <li key={item.id}>
                    <a className="font-semibold text-green underline" href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {view.links.some((link) => !link.official) ? (
            <p className="mt-3 rounded-xl bg-amber-bg p-3 text-sm text-amber" role="alert">{t(lang, "linkWarn")}</p>
          ) : null}
          <Listen text={`${view.reason} ${t(view.answerLang, "notRuling")} ${say(ONLY_INEC, view.answerLang)}`} lang={view.answerLang} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-11 rounded-full bg-green px-4 font-semibold text-on-green"
              onClick={() => {
                const href = `https://wa.me/?text=${encodeURIComponent(share)}`;
                window.open(href, "_blank", "noopener,noreferrer");
              }}
            >
              {t(lang, "share")}
            </button>
            {view.decision.datasetLabel === "false" && !view.confirmed ? (
              <button type="button" className="min-h-11 rounded-full border border-line px-4 font-semibold" onClick={() => setView({ ...view, confirmed: true })}>
                {say(p("Keep this suggestion", "Keep this suggestion", "Dobe ntụnye a", "Ajiye wannan shawara", "Pa ìmọ̀ràn yìí mọ́"), view.answerLang)}
              </button>
            ) : null}
            <Link to="/review" className="inline-flex min-h-11 items-center font-semibold text-green">
              Queue
            </Link>
          </div>
          <p className="mt-2 text-sm text-muted">
            {view.engine === "saved-facts" ? t(lang, "offlineAi") : `${t(lang, "polished")} Google Gemini (${view.model}).`}
          </p>
        </article>
      ) : null}
      <article className="rounded-card border border-line bg-sage p-4">
        <h2 className="font-serif text-xl">Fake pictures and videos</h2>
        <p className="mt-2 leading-relaxed">
          A picture or video can be made by a computer. Watch for light that does not match, strange hands, or a mouth that does not match the voice. Do not forward it. This app cannot check a file. Tell a fact-checker and look at inecnigeria.org.
        </p>
      </article>
      <HumanNote />
    </div>
  );
}
