import { createFileRoute } from "@tanstack/react-router";
import { Listen } from "@/components/blocks";
import { ShareButton } from "@/components/share-button";
import { FactCards } from "@/components/facts-view";
import {
  CONFIRM_2027,
  DETAILS_FIX,
  DETAILS_MASK,
  DETAILS_SHOW,
  DETAILS_TITLE,
  LGA_LINE,
  PVC_SELF,
  REGISTER_LINE,
  WARD_LINE,
  pvcCaption,
} from "@/content/election-2027";
import {
  CONFIRM_DATES,
  PVC_BODY,
  PVC_TITLE,
  VOTER_STEPS,
  VOTER_TITLE,
} from "@/content/inec-notes";
import { say, type Lang } from "@/content/lang";
import { drawNoticeCard } from "@/lib/share-card";
import { useA11y } from "@/lib/prefs";
import { t } from "@/content/ui";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Register to vote | VoteVoice Nigeria" }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const [prefs] = useA11y();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">{t(prefs.lang, "beforeTitle")}</h1>
      <FactCards ids={["reg-who", "reg-where", "reg-bring", "pvc-collect", "pvc-lost", "pvc-vote", "transfer"]} />
      <InecNotes lang={prefs.lang} />
      <VoterDetails lang={prefs.lang} />
    </div>
  );
}

function InecNotes({ lang }: { lang: Lang }) {
  const voter = VOTER_STEPS.map((step) => say(step, lang)).join(" ");
  const voterTitle = say(VOTER_TITLE, lang);
  const pvcTitle = say(PVC_TITLE, lang);
  const pvc = `${say(PVC_BODY, lang)} ${say(CONFIRM_DATES, lang)}`;
  return (
    <div className="card-grid">
      <article id="voter-not-found" className="rounded-card border border-line bg-card p-4">
        <h2 className="font-serif text-xl">{voterTitle}</h2>
        <ol className="mt-2 list-decimal space-y-3 pl-5 leading-relaxed">
          <li>
            {say(VOTER_STEPS[0], lang)}{" "}
            <a className="font-semibold text-green underline" href="https://cvr.inecnigeria.org/vvs" target="_blank" rel="noopener noreferrer">
              cvr.inecnigeria.org/vvs
            </a>
          </li>
          <li>{say(VOTER_STEPS[1], lang)}</li>
          <li>
            {say(VOTER_STEPS[2], lang)}
            <span className="mt-2 flex flex-col gap-1 font-semibold">
              <a className="text-green underline" href="tel:070022554632">0700-2255-4632</a>
              <a className="text-green underline" href="tel:09084444333">0908 444 4333</a>
              <a className="text-green underline" href="tel:09050858629">0905 085 8629</a>
              <a className="text-green underline" href="mailto:iccc@inec.gov.ng">iccc@inec.gov.ng</a>
            </span>
          </li>
          <li>{say(VOTER_STEPS[3], lang)}</li>
        </ol>
        <Listen text={`${voterTitle}. ${voter}`} lang={lang} />
      </article>
      <article id="pvc-dates" className="rounded-card border border-line bg-card p-4">
        <h2 className="font-serif text-xl">{pvcTitle}</h2>
        <p className="mt-2 leading-relaxed">{say(PVC_BODY, lang)}</p>
        <p className="mt-3 font-semibold leading-relaxed">
          <a className="text-green underline" href="https://www.inecnigeria.org" target="_blank" rel="noopener noreferrer">
            {say(CONFIRM_DATES, lang)}
          </a>
        </p>
        <div className="mt-3">
          <ShareButton
            lang={lang}
            filename="votevoice-pvc.png"
            caption={pvcCaption(lang)}
            draw={() =>
              drawNoticeCard({
                kicker: pvcTitle,
                hero: "PVC",
                heroLabel: pvcTitle,
                title: say(WARD_LINE, lang),
                rows: [say(LGA_LINE, lang), say(PVC_SELF, lang), say(REGISTER_LINE, lang)],
                footer: say(CONFIRM_2027, lang),
              })
            }
          />
        </div>
        <Listen text={`${pvcTitle}. ${pvc}`} lang={lang} />
      </article>
    </div>
  );
}

function VoterDetails({ lang }: { lang: Lang }) {
  const title = say(DETAILS_TITLE, lang);
  const show = say(DETAILS_SHOW, lang);
  const mask = say(DETAILS_MASK, lang);
  const fix = say(DETAILS_FIX, lang);
  return (
    <article id="voter-details" className="rounded-card border border-line bg-card p-4">
      <h2 className="font-serif text-xl">{title}</h2>
      <p className="mt-2 leading-relaxed">{show}</p>
      <p className="mt-2 leading-relaxed">{mask}</p>
      <p className="mt-2 leading-relaxed">{fix}</p>
      <p className="mt-3 font-semibold leading-relaxed">
        <a className="text-green underline" href="https://www.inecnigeria.org" target="_blank" rel="noopener noreferrer">
          {say(CONFIRM_2027, lang)}
        </a>
      </p>
      <Listen text={`${title}. ${show} ${mask} ${fix} ${say(CONFIRM_2027, lang)}`} lang={lang} />
    </article>
  );
}
