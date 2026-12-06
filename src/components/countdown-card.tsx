import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Listen } from "@/components/blocks";
import { ShareButton } from "@/components/share-button";
import {
  CONFIRM_2027,
  COUNTDOWN_TITLE,
  DATE_PASSED,
  DAYS,
  GOV_LINE,
  GUIDE_TITLE,
  HOURS,
  HOW_TITLE,
  LGA_LINE,
  MINUTES,
  PRES_DATE,
  PRES_LABEL,
  REGISTER_LINE,
  SECONDS,
  WARD_LINE,
  countdownCaption,
} from "@/content/election-2027";
import { say, type Lang } from "@/content/lang";
import { partsLeft } from "@/lib/countdown";
import { drawNoticeCard } from "@/lib/share-card";

const DATE_LINES = [WARD_LINE, LGA_LINE, REGISTER_LINE, GOV_LINE] as const;
const DOTS = ["bg-sun", "bg-sky", "bg-green", "bg-sun"] as const;

export function CountdownCard({ lang }: { lang: Lang }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  const left = now == null ? null : partsLeft(now);
  const title = say(COUNTDOWN_TITLE, lang);
  const pres = say(PRES_LABEL, lang);
  const when = say(PRES_DATE, lang);
  const dates = DATE_LINES.map((line) => say(line, lang));
  const spoken = `${title}. ${pres}. ${when}. ${dates.join(" ")} ${say(CONFIRM_2027, lang)}`;

  return (
    <article className="overflow-hidden rounded-card border border-line bg-card" aria-labelledby="election-countdown">
      <div className="bg-sun px-4 py-1" />
      <div className="bg-green px-4 py-5 text-on-green">
        <h2 id="election-countdown" className="text-sm font-bold">
          {title}
        </h2>
        <p className="mt-2 font-serif text-6xl font-black tabular-nums leading-none">{left ? left.days : "–"}</p>
        <p className="mt-1 text-lg font-semibold">{say(DAYS, lang)}</p>
        <p className="mt-3 font-serif text-2xl leading-tight">{pres}</p>
        <p className="mt-1 text-base font-semibold">{when}</p>
        {left?.done ? <p className="mt-2 font-semibold">{say(DATE_PASSED, lang)}</p> : null}
      </div>
      <div className="grid grid-cols-3 gap-2 bg-sage px-4 py-3">
        <Tick label={say(HOURS, lang)} value={left ? left.hours : "–"} />
        <Tick label={say(MINUTES, lang)} value={left ? left.minutes : "–"} />
        <Tick label={say(SECONDS, lang)} value={left ? left.seconds : "–"} />
      </div>
      <ul className="grid gap-2 px-4 py-4 sm:grid-cols-2">
        {dates.map((line, index) => (
          <li key={line} className="flex items-start gap-3 rounded-xl bg-sage px-3 py-3">
            <span className={`mt-1.5 size-3 shrink-0 rounded-full ${DOTS[index]}`} aria-hidden="true" />
            <span className="font-semibold leading-snug">{line}</span>
          </li>
        ))}
      </ul>
      <p className="px-4 font-semibold leading-relaxed">
        <a className="text-green underline" href="https://www.inecnigeria.org" target="_blank" rel="noopener noreferrer">
          {say(CONFIRM_2027, lang)}
        </a>
      </p>
      <div className="flex flex-col gap-3 px-4 py-4">
        <Listen text={spoken} lang={lang} />
        <ShareButton
          lang={lang}
          filename="votevoice-countdown.png"
          caption={() => countdownCaption(lang, partsLeft(Date.now()).days)}
          draw={() => {
            const live = partsLeft(Date.now());
            return drawNoticeCard({
              kicker: title,
              hero: String(live.days),
              heroLabel: live.done ? say(DATE_PASSED, lang) : say(DAYS, lang),
              title: `${pres}. ${when}`,
              rows: dates,
              footer: say(CONFIRM_2027, lang),
            });
          }}
        />
        <Link to="/how-winner" className="inline-flex min-h-11 items-center font-bold text-green">
          {say(HOW_TITLE, lang)}
        </Link>
        <Link to="/results-guide" className="inline-flex min-h-11 items-center font-bold text-green">
          {say(GUIDE_TITLE, lang)}
        </Link>
      </div>
    </article>
  );
}

function Tick({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl bg-card px-2 py-2 text-center">
      <p className="font-serif text-2xl font-black tabular-nums text-ink">{typeof value === "number" ? String(value).padStart(2, "0") : value}</p>
      <p className="text-sm font-semibold text-ink">{label}</p>
    </div>
  );
}
