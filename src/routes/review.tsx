import { Link, createFileRoute } from "@tanstack/react-router";
import { Listen } from "@/components/blocks";
import { HumanNote, DemoBanner } from "@/components/facts-view";
import { p, say } from "@/content/lang";
import { t } from "@/content/ui";
import { useA11y, useMemory } from "@/lib/prefs";

const STORY = [
  {
    src: "/intro/review-ask.jpg",
    line: p(
      "A message comes in. Someone is not sure it is true. It can be a chat forward.",
      "Message don come. Person no sure say e true. E fit be chat wey dem forward.",
      "Ozi abatala. Onye na-ejighị n'aka na ọ bụ eziokwu. Ọ nwere ike ịbụ nkata e zigara.",
      "Saƙo ya zo. Mutum bai tabbata ba cewa gaskiya ne. Yana iya zama saƙon da aka tura.",
      "Ìránṣẹ́ dé. Ẹni kò dá wọ́n lé e pé òótọ́ ni. Ó lè jẹ́ ìránṣẹ́ tí wọ́n fi ránṣẹ́.",
    ),
  },
  {
    src: "/intro/review-read.jpg",
    line: p(
      "The app does not decide. It does not call the message false. In the full version, a trained reviewer will check this.",
      "The app no dey decide. E no go call the message false. For the full version, a trained reviewer go check this.",
      "Ngwa a anaghị ekpebi. Ọ naghị akpọ ozi ahụ ụgha. Na ụdị zuru oke, onye nyocha a zụrụ azụ ga-elele nke a.",
      "Manhajar ba ta yanke hukunci ba. Ba ta kiran saƙon ƙarya ba. A cikakkiyar sigar, mai duba da aka horar zai duba wannan.",
      "Ètò yìí kò pinnu. Kò pe ìránṣẹ́ náà irọ́. Nínú ẹ̀dà tó pé, olùṣàyẹ̀wò tí a kọ́ yóò ṣàyẹ̀wò èyí.",
    ),
  },
  {
    src: "/intro/review-choice.jpg",
    line: p(
      "The suggestion can be kept, or set aside. This stays on this phone. It is not an official ruling.",
      "You fit keep the suggestion, or set am aside. E dey this phone. E no be official ruling.",
      "Enwere ike idobe ntụnye, ma ọ bụ wepu ya. Ọ nọ na ekwentị a. Ọ bụghị mkpebi gọọmentị.",
      "Ana iya ajiye shawarar, ko a ajiye ta gefe. Tana kan wannan waya. Ba hukunci na hukuma ba.",
      "A lè pa ìmọ̀ràn mọ́, tàbí fi sí ẹ̀gbẹ́. Ó wà lórí fóònù yìí. Kì í ṣe ìdájọ́ ìjọba.",
    ),
  },
] as const;

export const Route = createFileRoute("/review")({
  head: () => ({ meta: [{ title: "Review queue | VoteVoice Nigeria" }] }),
  component: ReviewPage,
});

function ReviewPage() {
  const [prefs] = useA11y();
  const lang = prefs.lang;
  const [memory, update] = useMemory();
  const open = [...memory.reviews].sort((a, b) => b.harm - a.harm);
  const lines = STORY.map((item) => say(item.line, lang));
  const empty = say(
    p(
      "Nothing is waiting. Open Check a rumour. If the app is not sure, the note comes here. In the full version, a trained reviewer will check this.",
      "Nothing dey wait. Open Check a rumour. If the app no sure, the note go come here. For the full version, a trained reviewer go check this.",
      "Ọnweghị ihe na-eche. Mepee Lelee asịrị. Ọ bụrụ na ngwa ejighị n'aka, ndetu na-abịa ebe a. Na ụdị zuru oke, onye nyocha a zụrụ azụ ga-elele nke a.",
      "Babu komai da ke jira. Buɗe Duba jita. Idan manhaja ba ta da tabbaci, bayanin zai zo nan. A cikakkiyar sigar, mai duba da aka horar zai duba wannan.",
      "Kò sí nǹkan tó ń dúró. Ṣí Ṣàyẹ̀wò òfòfó. Bí ètò kò bá dá wọ́n lé e, àkọsílẹ̀ dé ibí. Nínú ẹ̀dà tó pé, olùṣàyẹ̀wò tí a kọ́ yóò ṣàyẹ̀wò èyí.",
    ),
    lang,
  );
  return (
    <div className="flex flex-col gap-4">
      <DemoBanner />
      <h1 className="font-serif text-3xl">
        {say(p("Review queue", "Review queue", "Ahịrị nyocha", "Layin dubawa", "Ìlà ìṣàyẹ̀wò"), lang)}
      </h1>
      <div className="card-grid">
      {STORY.map((item, index) => (
        <article key={item.src} className="rounded-card border border-line bg-card p-4">
          <img
            src={item.src}
            alt=""
            className="guide-bob art h-52 w-full rounded-card object-cover"
            style={{ animationDelay: `${index * 0.4}s` }}
          />
          <p className="mt-3 text-lg font-bold leading-snug">
            <span className="text-green">{index + 1}. </span>
            {lines[index]}
          </p>
        </article>
      ))}
      </div>
      <Listen text={lines.join(" ")} lang={lang} />
      {open.length === 0 ? (
        <p className="text-lg font-bold leading-snug" role="status">
          {empty}{" "}
          <Link to="/rumour" className="text-green underline">
            {say(p("Check a rumour", "Check rumour", "Lelee asịrị", "Duba jita", "Ṣàyẹ̀wò òfòfó"), lang)}
          </Link>
        </p>
      ) : null}
      {open.map((item) => (
        <article key={item.id} className="rounded-card border border-line bg-card p-4">
          <p className="text-sm font-semibold text-muted">
            {say(p("Risk", "Risk", "Ihe egwu", "Haɗari", "Ewu"), lang)} {item.harm} · {Math.round(item.confidence * 100)}% · {item.status}
          </p>
          <p className="mt-2 text-lg leading-relaxed">{item.text}</p>
          <p className="mt-2 text-sm">
            {say(p("Suggested note", "Suggested note", "Ndetu a tụrụ aro", "Bayani da aka ba da shawara", "Àkọsílẹ̀ tí a dábàá"), lang)}: {item.suggested}. {item.claimId ?? ""}.
          </p>
          {item.status === "open" ? (
            <div className="mt-3 flex flex-col gap-2">
              <button type="button" className="min-h-14 rounded-full bg-green text-lg font-black text-on-green" onClick={() => setStatus(update, item.id, "confirmed")}>
                {say(p("Keep this suggestion", "Keep this suggestion", "Dobe ntụnye a", "Ajiye wannan shawara", "Pa ìmọ̀ràn yìí mọ́"), lang)}
              </button>
              <button type="button" className="min-h-14 rounded-full border border-line text-lg font-black" onClick={() => setStatus(update, item.id, "set_aside")}>
                {say(p("Set it aside", "Set am aside", "Wepu ya", "Ajiye shi gefe", "Fi sí ẹ̀gbẹ́"), lang)}
              </button>
            </div>
          ) : null}
        </article>
      ))}
      <p className="text-sm">{t(lang, "notRuling")}</p>
      <HumanNote />
    </div>
  );
}

function setStatus(
  update: (recipe: (current: ReturnType<typeof useMemory>[0]) => ReturnType<typeof useMemory>[0]) => void,
  id: string,
  status: "confirmed" | "set_aside",
) {
  update((current) => ({
    ...current,
    reviews: current.reviews.map((item) => (item.id === id ? { ...item, status } : item)),
  }));
}
