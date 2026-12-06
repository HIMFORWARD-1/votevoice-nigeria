import { FACTS, SOURCE_LINE } from "@/content/facts";
import { say } from "@/content/lang";
import { INTRO } from "@/content/pictures";
import { t } from "@/content/ui";
import { useA11y } from "@/lib/prefs";
import { Listen, plain } from "@/components/blocks";

export function IntroPhoto({ id, lang }: { id: string; lang: Parameters<typeof say>[1] }) {
  const pic = INTRO[id];
  if (!pic) return null;
  const alt = say(pic.alt, lang);
  return (
    <figure className="mb-3">
      <img src={pic.src} alt="" className="art h-40 w-full rounded-card object-cover" />
      <figcaption className="mt-2 text-base font-bold leading-snug">{alt}</figcaption>
    </figure>
  );
}

export function FactCards({ ids }: { ids: string[] }) {
  const [prefs] = useA11y();
  const facts = ids.map((id) => FACTS.find((fact) => fact.id === id)).filter((fact) => fact != null);
  return (
    <div className="card-grid">
      {facts.map((fact) => {
        const title = say(fact.title, prefs.lang);
        const body = plain(say(fact.body, prefs.lang), prefs.simple);
        const seen = INTRO[fact.id] ? say(INTRO[fact.id].alt, prefs.lang) : "";
        return (
          <article key={fact.id} id={fact.id} className="rounded-card border border-line bg-card p-4">
            <IntroPhoto id={fact.id} lang={prefs.lang} />
            <h2 className="font-serif text-xl">{title}</h2>
            <p className="mt-2 leading-relaxed" data-read>
              {body}
            </p>
            <Listen text={`${seen} ${title}. ${body}`} lang={prefs.lang} clip={fact.id} />
            <p className="mt-3 text-sm text-muted">{say(SOURCE_LINE, prefs.lang)}</p>
          </article>
        );
      })}
    </div>
  );
}

export function DemoBanner() {
  return (
    <p className="rounded-card border border-amber bg-amber-bg px-4 py-3 text-base font-bold leading-snug text-amber" role="status">
      Demo data for practice only. Not real records.
    </p>
  );
}

export function HumanNote() {
  const [prefs] = useA11y();
  return <p className="text-sm text-muted">{t(prefs.lang, "human")}</p>;
}
