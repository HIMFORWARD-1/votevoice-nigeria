import { createFileRoute, Link } from "@tanstack/react-router";
import { Listen } from "@/components/blocks";
import { SHEET_TITLE } from "@/content/inec-notes";
import {
  BOX_TITLE,
  BOXES,
  CHECK_NEXT,
  DEMO_DATA,
  DEMO_NOTE,
  GUIDE_INTRO,
  GUIDE_TITLE,
  IREV_STEPS,
  STEPS_TITLE,
  TRACKER_TITLE,
} from "@/content/election-2027";
import { say } from "@/content/lang";
import { demoUploads } from "@/lib/demo-uploads";
import { useA11y } from "@/lib/prefs";

export const Route = createFileRoute("/results-guide")({
  head: () => ({ meta: [{ title: "See your polling unit result | VoteVoice Nigeria" }] }),
  component: ResultsGuidePage,
});

function ResultsGuidePage() {
  const [prefs] = useA11y();
  const lang = prefs.lang;
  const title = say(GUIDE_TITLE, lang);
  const intro = say(GUIDE_INTRO, lang);
  const steps = IREV_STEPS.map((step) => say(step, lang));
  const rows = demoUploads();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">{title}</h1>
      <p className="leading-relaxed" data-read>
        {intro}
      </p>
      <p>
        <a className="font-semibold text-green underline" href="https://irev.inecnigeria.org" target="_blank" rel="noopener noreferrer">
          irev.inecnigeria.org
        </a>
      </p>
      <Listen text={`${title}. ${intro} irev.inecnigeria.org. ${steps.join(" ")}`} lang={lang} />
      <section className="rounded-card border border-line bg-card p-4">
        <h2 className="font-serif text-2xl">{say(STEPS_TITLE, lang)}</h2>
        <ol className="mt-3 list-decimal space-y-3 pl-5 leading-relaxed">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <h2 className="font-serif text-2xl">{say(BOX_TITLE, lang)}</h2>
      <div className="card-grid">
        {BOXES.map((box) => (
          <article key={box.title.en} className="rounded-card border border-line bg-card p-4">
            <h3 className="font-serif text-xl">{say(box.title, lang)}</h3>
            <p className="mt-2 leading-relaxed">{say(box.body, lang)}</p>
          </article>
        ))}
      </div>
      <p className="leading-relaxed">{say(CHECK_NEXT, lang)}</p>
      <Link to="/result-check" className="inline-flex min-h-12 items-center justify-center rounded-full bg-green px-4 text-lg font-black text-on-green">
        {say(SHEET_TITLE, lang)}
      </Link>
      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-2xl">{say(TRACKER_TITLE, lang)}</h2>
        <p className="rounded-card border border-amber bg-amber-bg px-4 py-3 text-base font-bold leading-snug text-amber" role="status">
          {say(DEMO_DATA, lang)}
        </p>
        <p className="leading-relaxed">{say(DEMO_NOTE, lang)}</p>
        <ul className="grid gap-2 md:grid-cols-2">
          {rows.map((row) => (
            <li key={row.state} className="flex items-center gap-2 rounded-xl bg-card px-3 py-2">
              <span className="w-28 shrink-0 font-semibold">{row.state}</span>
              <span className="h-3 min-w-0 flex-1 rounded-full bg-sage">
                <span className="block h-3 rounded-full bg-green" style={{ width: `${row.pct}%` }} />
              </span>
              <span className="w-12 text-right font-bold tabular-nums">{row.pct}%</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
