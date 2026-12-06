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
import { p, say, type Lang } from "@/content/lang";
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
      <RegisterWatch lang={prefs.lang} />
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

const WATCH_TITLE = p(
  "Register Watch: what a clean register means",
  "Register Watch: wetin clean register mean",
  "Register Watch: ihe rejista dị ọcha pụtara",
  "Register Watch: ma'anar rajista mai tsabta",
  "Register Watch: ohun tí àkọsílẹ̀ tó mọ́ túmọ̀ sí",
);
const WATCH_BODY = p(
  "A clean voter register has one record for each real, living, eligible voter. A duplicate is when the same person, or the same photo, appears in more than one record. INEC cleans the register by removing duplicates and ineligible records before it publishes the final certified register on 15 December 2026.",
  "Clean voter register get one record for each real voter wey dey alive and qualify. Duplicate na when the same person or the same photo appear for more than one record. INEC dey clean the register, dey remove duplicate and records wey no qualify, before dem publish the final certified register on 15 December 2026.",
  "Rejista ndị ntuliaka dị ọcha nwere otu ndekọ maka onye ntuliaka ọ bụla dị ndụ ma ruo eru. Abụọ (duplicate) bụ mgbe otu onye ma ọ bụ otu foto pụtara n'ihe karịrị otu ndekọ. INEC na-ehicha rejista tupu ya ebipụta rejista ikpeazụ na 15 Disemba 2026.",
  "Rajistar masu zaɓe mai tsabta tana da rikodi ɗaya ga kowane mai zaɓe na gaske, mai rai, wanda ya cancanta. Kwafi (duplicate) shi ne idan mutum ɗaya ko hoto ɗaya ya bayyana a rikodi fiye da ɗaya. INEC tana tsaftace rajistar kafin ta buga rajista ta ƙarshe a 15 Disamba 2026.",
  "Àkọsílẹ̀ olùdìbò tó mọ́ ní àkọsílẹ̀ kan fún olùdìbò gidi kọ̀ọ̀kan tó wà láàyè tó sì tọ́. Àdàkọ (duplicate) ni nígbà tí ẹni kan náà tàbí fọ́tò kan náà bá farahàn ní àkọsílẹ̀ ju ẹyọ kan lọ. INEC ń fọ àkọsílẹ̀ náà kí ó tó tẹ àkọsílẹ̀ ìkẹyìn jáde ní 15 December 2026.",
);
const WATCH_AUDIT = p(
  "Independent audits: according to Mundx Analytics (public posts, 4 December 2026), about 337,795 of 103.5 million records on INEC's public register display shared a photo with another record, and most of these were in four states. Mundx says it will audit again after the updated register on 15 December. These are third-party figures, not INEC findings, and they count records, not people.",
  "Independent audit: according to Mundx Analytics (public posts, 4 December 2026), about 337,795 out of 103.5 million records for INEC public register share photo with another record, and most of them dey four states. Mundx talk say dem go check again after the new register on 15 December. Na third-party figures, no be INEC finding, and na records dem count, no be people.",
  "Nyocha nọọrọ onwe ya: dị ka Mundx Analytics si kwuo (ozi ọha, 4 Disemba 2026), ihe dị ka 337,795 n'ime nde 103.5 ndekọ nwere otu foto ya na ndekọ ọzọ. Ndị a bụ ọnụọgụ ndị ọzọ, ọ bụghị nchọpụta INEC, ha na-agụ ndekọ, ọ bụghị mmadụ.",
  "Binciken masu zaman kansu: a cewar Mundx Analytics (saƙonnin jama'a, 4 Disamba 2026), kusan rikodi 337,795 daga cikin miliyan 103.5 suna da hoto ɗaya da wani rikodi. Waɗannan alkaluman wasu ne, ba binciken INEC ba, kuma suna ƙirga rikodi ne, ba mutane ba.",
  "Àyẹ̀wò òmìnira: gẹ́gẹ́ bí Mundx Analytics ṣe sọ (ìfiránṣẹ́ gbogbogbò, 4 December 2026), nǹkan bí àkọsílẹ̀ 337,795 nínú mílíọ̀nù 103.5 ló ní fọ́tò kan náà pẹ̀lú àkọsílẹ̀ míì. Èyí jẹ́ nọ́ńbà ẹlòmíì, kì í ṣe àbájáde INEC, wọ́n sì ka àkọsílẹ̀, kì í ṣe ènìyàn.",
);
const WATCH_DO = p(
  "What you can do: check your own record, and if your photo is missing or a detail is wrong, visit your ward office (7 to 13 December) or LGA office (14 to 31 December) before the final register is published.",
  "Wetin you fit do: check your own record. If your photo no dey or any detail wrong, go your ward office (7 to 13 December) or LGA office (14 to 31 December) before dem publish the final register.",
  "Ihe ị nwere ike ime: lelee ndekọ gị. Ọ bụrụ na foto gị adịghị ma ọ bụ nkọwa ezighi ezi, gaa ụlọ ọrụ ward (7 ruo 13 Disemba) ma ọ bụ LGA (14 ruo 31 Disemba).",
  "Abin da za ka iya yi: duba rikodinka. Idan hotonka ba ya nan ko wani bayani ba daidai ba ne, je ofishin ward (7 zuwa 13 Disamba) ko LGA (14 zuwa 31 Disamba).",
  "Ohun tí o lè ṣe: ṣàyẹ̀wò àkọsílẹ̀ rẹ. Bí fọ́tò rẹ kò bá sí tàbí àlàyé kan kò tọ́, lọ sí ọ́fíìsì wọ́dù (7 sí 13 December) tàbí LGA (14 sí 31 December).",
);

function RegisterWatch({ lang }: { lang: Lang }) {
  const title = say(WATCH_TITLE, lang);
  const body = say(WATCH_BODY, lang);
  const audit = say(WATCH_AUDIT, lang);
  const todo = say(WATCH_DO, lang);
  return (
    <article id="register-watch" className="rounded-card border border-line bg-card p-4">
      <p className="text-sm font-bold uppercase tracking-wide text-sky">For observers, civil society and journalists</p>
      <h2 className="mt-1 font-serif text-xl">{title}</h2>
      <p className="mt-2 leading-relaxed">{body}</p>
      <p className="mt-2 rounded-xl bg-sky-bg p-3 text-sm leading-relaxed">
        {audit}{" "}
        <a className="font-semibold text-green underline" href="https://www.facebook.com/mundx.analytics" target="_blank" rel="noopener noreferrer">
          Mundx Analytics
        </a>
      </p>
      <p className="mt-2 leading-relaxed">{todo}</p>
      <p className="mt-3 font-semibold leading-relaxed">
        <a className="text-green underline" href="https://www.inecnigeria.org" target="_blank" rel="noopener noreferrer">
          {say(CONFIRM_2027, lang)}
        </a>
      </p>
      <Listen text={`${title}. ${body} ${audit} ${todo}`} lang={lang} />
    </article>
  );
}
