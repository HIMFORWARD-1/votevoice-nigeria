import { createFileRoute, Link } from "@tanstack/react-router";
import { FACTS } from "@/content/facts";
import { SHEET_TITLE } from "@/content/inec-notes";
import { say, p } from "@/content/lang";
import { t } from "@/content/ui";
import { Listen, plain } from "@/components/blocks";
import { IntroPhoto } from "@/components/facts-view";
import { INTRO } from "@/content/pictures";
import { useA11y, useMemory } from "@/lib/prefs";

const ORDER = ["unit", "hours", "steps", "bvas", "secret", "weather"] as const;

export const Route = createFileRoute("/election-day")({
  head: () => ({ meta: [{ title: "Election day | VoteVoice Nigeria" }] }),
  component: DayPage,
});

function DayPage() {
  const [prefs] = useA11y();
  const [memory, update] = useMemory();
  const lang = prefs.lang;
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">{t(lang, "dayTitle")}</h1>
      <Link to="/practice" className="flex min-h-16 items-center justify-center rounded-full bg-green px-4 text-xl font-black text-on-green">
        {say(p("Practise voting", "Practise how to vote", "Meọ vootu", "Yi atisaye ƙuri'a", "Ṣe àdánwò ìdìbò"), lang)}
      </Link>
      <Link to="/result-check" className="flex min-h-16 items-center justify-center rounded-full border-2 border-green px-4 text-center text-xl font-black text-green">
        {say(SHEET_TITLE, lang)}
      </Link>
      <Link to="/poster" className="overflow-hidden rounded-card border-4 border-green bg-card">
        <img src="/intro/poster-door.jpg" alt="" className="art h-36 w-full object-cover" />
        <span className="flex min-h-16 items-center justify-center bg-sun px-4 text-center text-2xl font-black text-on-sun">
          {say(p("Tap here — open the poster", "Tap here — open the poster", "Pịa ebe a — mepee posta", "Danna nan — buɗe hoton", "Tẹ ibí — ṣí póstà"), lang)} →
        </span>
      </Link>
      <p className="text-sm text-muted">{t(lang, "noPersonal")}</p>
      <div className="card-grid">
      {ORDER.map((id) => {
        const fact = FACTS.find((item) => item.id === id);
        if (!fact) return null;
        const title = say(fact.title, lang);
        const body = plain(say(fact.body, lang), prefs.simple);
        const seen = INTRO[id] ? say(INTRO[id].alt, lang) : "";
        const on = Boolean(memory.checks[id]);
        return (
          <article key={id} className="rounded-card border border-line bg-card p-4">
            <IntroPhoto id={id} lang={lang} />
            <button
              type="button"
              aria-pressed={on}
              className="flex min-h-11 w-full items-start gap-3 text-left"
              onClick={() =>
                update((current) => ({
                  ...current,
                  checks: { ...current.checks, [id]: !current.checks[id] },
                }))
              }
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border ${on ? "border-green bg-green text-on-green" : "border-line"}`}
              >
                {on ? "✓" : ""}
              </span>
              <span>
                <span className="block font-serif text-xl">{title}</span>
                <span className="mt-1 block leading-relaxed" data-read>
                  {body}
                </span>
              </span>
            </button>
            <Listen text={`${seen} ${title}. ${body}`} lang={lang} clip={id} />
          </article>
        );
      })}
      </div>
      <Link to="/story" className="min-h-11 font-semibold text-green">
        {t(lang, "navSteps")} — slideshow
      </Link>
      <Link to="/units" className="min-h-11 font-semibold text-green">
        Practice unit lookup
      </Link>
    </div>
  );
}
