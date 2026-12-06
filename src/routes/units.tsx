import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Listen } from "@/components/blocks";
import { DemoBanner } from "@/components/facts-view";
import { p, say } from "@/content/lang";
import { loadPack } from "@/lib/datasets";
import { t } from "@/content/ui";
import { useA11y } from "@/lib/prefs";

const SAMPLES = ["SIM-00001", "SIM-00046", "SIM-00091", "SIM-00136"] as const;

export const Route = createFileRoute("/units")({
  head: () => ({ meta: [{ title: "Polling unit lookup | VoteVoice Nigeria" }] }),
  component: UnitsPage,
});

function UnitsPage() {
  const [prefs] = useA11y();
  const lang = prefs.lang;
  const pack = loadPack();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const rows = useMemo(() => {
    if (needle.length < 2) return [];
    return pack.units
      .filter((row) =>
        [row.pu_id, row.state, row.lga, row.ward, row.settlement].join(" ").toLowerCase().includes(needle),
      )
      .slice(0, 5);
  }, [needle, pack.units]);
  const title = say(
    p(
      "What you are practicing",
      "Wetin you dey practice",
      "Ihe ị na-eme mmegafe",
      "Abin da kake atisaye",
      "Ohun tí o ń dánwò",
    ),
    lang,
  );
  const steps = [
    p(
      "You are practicing how to find your polling unit. A polling unit is the place where you go to vote.",
      "You dey practice how to find your polling unit. Polling unit na the place where you go vote.",
      "Ị na-eme mmegafe otú ị ga-esi chọta ebe ị na-atụ vootu. Ebe ntuliaka bụ ebe ị na-aga ịtụ vootu.",
      "Kana atisaye yadda za ka gano rukunin zaɓen ka. Rukunin zaɓe shi ne wurin da kake jefa ƙuri'a.",
      "O ń dánwò bí o ṣe lè rí ibi ìdìbò rẹ. Ibi ìdìbò ni ibi tí o lọ láti dìbò.",
    ),
    p(
      "On a real day, that place is printed on your PVC. This practice does not use your real card.",
      "For real day, that place dey for your PVC. This practice no use your real card.",
      "N'ezie, ebe ahụ ka e dere na PVC gị. Mmegafe a anaghị eji kaadị gị n'ezie.",
      "A rana ta gaske, wannan wuri yana kan PVC ɗinka. Wannan atisaye baya amfani da katin ka na gaske.",
      "Lọ́jọ́ òtítọ́, ibi náà wà lórí PVC rẹ. Àdánwò yìí kò lo káàdì gidi rẹ.",
    ),
    p(
      "Here you type a pretend code, or you tap one. Pretend codes start with SIM. Try SIM-00001.",
      "Here you go type pretend code, or you tap one. Pretend code dey start with SIM. Try SIM-00001.",
      "Ebe a, ị na-ede koodu mmegafe, ma ọ bụ ị pịa otu. Koodu mmegafe na-amalite na SIM. Nwaa SIM-00001.",
      "A nan ka rubuta lambar wasa, ko ka danna ɗaya. Lambobin wasa suna farawa da SIM. Gwada SIM-00001.",
      "Níbí o tẹ koodu àdánwò, tàbí o tẹ ọ̀kan. Àwọn koodu àdánwò bẹ̀rẹ̀ pẹ̀lú SIM. Gbìyànjú SIM-00001.",
    ),
    p(
      "The place that appears is pretend. It is not your polling unit. Nothing is sent. Do not type your real number here.",
      "The place wey show na pretend. E no be your polling unit. Nothing dey send. No type your real number here.",
      "Ebe pụtara bụ nke mmegafe. Ọ bụghị ebe ị na-atụ vootu. Ọnweghị ihe a na-eziga. Etinyela nọmba gị n'ezie ebe a.",
      "Wurin da ya bayyana wasa ne. Ba rukunin zaɓen ka ba. Ba a aika komai ba. Kada ka rubuta lambar ka ta gaske a nan.",
      "Ibi tí ó hàn jẹ́ àdánwò. Kì í ṣe ibi ìdìbò rẹ. A kò ránṣẹ́ nǹkankan. Má tẹ nọ́mbà gidi rẹ síbí.",
    ),
  ].map((line) => say(line, lang));
  return (
    <div className="flex flex-col gap-4">
      <DemoBanner />
      <h1 className="font-serif text-3xl">{title}</h1>
      <figure>
        <video
          src="/intro/unit-practice.mp4?v=3"
          controls
          playsInline
          preload="metadata"
          className="aspect-[9/16] max-h-[28rem] w-full rounded-card bg-ink object-contain"
        />
        <figcaption className="mt-2 text-lg font-bold leading-snug">
          {say(
            p(
              "Watch the words on the video. They say the same four steps as the list below.",
              "Watch the words for the video. Na the same four step wey dey the list below.",
              "Lee okwu ndị dị na vidiyo. Ha bụ otu nzọụkwụ anọ ahụ dị na ndepụta dị n'okpuru.",
              "Kalli kalmomin da ke cikin bidiyo. Su ne matakai huɗu ɗaya da jerin da ke ƙasa.",
              "Wo àwọn ọ̀rọ̀ lórí fídíò. Wọ́n jẹ́ ìgbésẹ̀ mẹ́rin kan náà tó wà nísàlẹ̀.",
            ),
            lang,
          )}
        </figcaption>
      </figure>
      <ol className="flex flex-col gap-3 text-lg leading-relaxed">
        {steps.map((step, index) => (
          <li key={step} className="rounded-card border border-line bg-card p-4">
            <span className="font-black text-green">{index + 1}. </span>
            {step}
          </li>
        ))}
      </ol>
      <Listen text={`${title}. ${steps.join(" ")}`} lang={lang} />
      <p className="text-sm font-semibold">{t(lang, "demoData")}</p>
      <label className="flex flex-col gap-1 text-lg font-bold">
        {say(p("Type a practice code", "Type practice code", "Dee koodu mmegafe", "Rubuta lambar atisaye", "Tẹ koodu àdánwò"), lang)}
        <input
          className="min-h-14 rounded-xl border border-line bg-card px-3 text-lg"
          value={query}
          maxLength={40}
          autoComplete="off"
          placeholder="SIM-00001"
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="flex flex-col gap-2">
        <p className="font-bold">
          {say(p("Or tap a practice choice", "Or tap practice choice", "Ma ọ bụ pịa nhọrọ mmegafe", "Ko danna zaɓin atisaye", "Tàbí tẹ àṣàyàn àdánwò"), lang)}
        </p>
        {SAMPLES.map((code) => (
          <button
            key={code}
            type="button"
            className="min-h-14 rounded-full bg-green text-xl font-black text-on-green"
            onClick={() => setQuery(code)}
          >
            {code}
          </button>
        ))}
      </div>
      {needle.length >= 2 && rows.length === 0 ? (
        <p className="text-lg font-bold" role="status">
          {say(
            p(
              "No practice code like that. Try SIM-00001. This is not your real unit.",
              "No practice code like that. Try SIM-00001. This no be your real unit.",
              "Enweghị koodu mmegafe dị otú ahụ. Nwaa SIM-00001. Nke a abụghị ebe gị n'ezie.",
              "Babu lambar atisaye irin wannan. Gwada SIM-00001. Wannan ba rukunin ka na gaske ba.",
              "Kò sí koodu àdánwò báyẹn. Gbìyànjú SIM-00001. Èyí kì í ṣe ibi gidi rẹ.",
            ),
            lang,
          )}
        </p>
      ) : null}
      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.pu_id} className="rounded-card border border-line bg-card p-4 text-lg leading-relaxed">
            <p className="font-black">{row.pu_id}</p>
            <p>
              {row.settlement}, {row.ward}, {row.lga}, {row.state}.
            </p>
            <p>
              {say(p("Made up. Not your unit.", "Make-up. No be your unit.", "E mere ya. Ọ bụghị ebe gị.", "An ƙirƙira shi. Ba rukunin ka ba.", "A dá a. Kì í ṣe ibi rẹ."), lang)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
