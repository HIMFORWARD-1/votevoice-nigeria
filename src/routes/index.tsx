import { createFileRoute, Link } from "@tanstack/react-router";
import { CountdownCard } from "@/components/countdown-card";
import { SHEET_HOME, SHEET_TITLE } from "@/content/inec-notes";
import { p, say } from "@/content/lang";
import { t } from "@/content/ui";
import { useA11y } from "@/lib/prefs";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Home | VoteVoice Nigeria" }] }),
  component: Home,
});

function Home() {
  const [prefs] = useA11y();
  const lang = prefs.lang;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-serif text-3xl leading-tight">{t(lang, "hello")}</h1>
        <p className="mt-2 leading-relaxed" data-read>
          {t(lang, "helloBody")}
        </p>
      </div>
      <CountdownCard lang={lang} />
      <div className="grid grid-cols-2 gap-3">
        <Tile to="/register" title={t(lang, "tileRegister")} image="/intro/centre.jpg" note={say(p("A centre. It is free.", "Centre. E free.", "Ebe a. Ọ bụ n'efu.", "Wuri. Kyauta ce.", "Ibi kan. Ọ̀fẹ́ ni."), lang)} />
        <Tile to="/register" hash="pvc-collect" title={t(lang, "tilePvc")} image="/intro/card-hands.jpg" note={say(p("A green card in the hands.", "Green card dey for hand.", "Kaadị nọ n'aka.", "Kati yana hannu.", "Káàdì wà lọ́wọ́."), lang)} />
        <Tile to="/election-day" title={t(lang, "tileSteps")} image="/poster/queue.jpg" note={say(p("People wait in a queue.", "People dey for queue.", "Ndị mmadụ nọ n'ahịrị.", "Mutane suna cikin layi.", "Àwọn ènìyàn wà ní ìlà."), lang)} />
        <Tile to="/rights" title={t(lang, "tileRights")} image="/intro/no.jpg" note={say(p("A hand says no. The vote stays hidden.", "Hand dey say no. Vote dey hide.", "Aka na-asị mba. Vootu zoro ezo.", "Hannu yana cewa a'a. Ƙuri'a ta ɓoye.", "Ọwọ́ ń sọ pé bẹ́ẹ̀kọ́. Ìbò wà ní ìkọ̀kọ̀."), lang)} />
      </div>
      <Link
        to="/result-check"
        className="overflow-hidden rounded-card border border-line bg-card"
        aria-label={say(SHEET_TITLE, lang)}
      >
        <img src="/art/step-results.jpg" alt="" className="art h-40 w-full object-cover" />
        <span className="block px-4 py-3">
          <span className="block text-xl font-black leading-tight">{say(SHEET_TITLE, lang)}</span>
          <span className="mt-1 block text-base font-semibold leading-snug">{say(SHEET_HOME, lang)}</span>
        </span>
      </Link>
      <Link
        to="/poster"
        className="overflow-hidden rounded-card border border-line bg-card"
        aria-label={say(p("Open the community poster", "Open the community poster", "Mepee posta obodo", "Buɗe hoton al'umma", "Ṣí póstà àgbègbè"), lang)}
      >
        <img src="/intro/poster-door.jpg" alt="" className="art h-40 w-full object-cover" />
        <span className="block px-4 py-3">
          <span className="block text-xl font-black leading-tight">
            {say(p("Community poster", "Community poster", "Posta obodo", "Hoton al'umma", "Póstà àgbègbè"), lang)}
          </span>
          <span className="mt-1 block text-base font-semibold leading-snug">
            {say(p("Open, share or print.", "Open, share or print.", "Mepee, kesaa ma ọ bụ bie.", "Buɗe, raba ko buga.", "Ṣí, pín tàbí tẹ̀ jáde."), lang)}
          </span>
        </span>
      </Link>
    </div>
  );
}

function Tile({ to, title, hash, image, note }: { to: "/register" | "/election-day" | "/rights"; title: string; hash?: string; image: string; note: string }) {
  return (
    <Link to={to} hash={hash} className="overflow-hidden rounded-card border border-line bg-card font-semibold leading-snug">
      <img src={image} alt="" className="art h-28 w-full object-cover" />
      <span className="block p-3">
        <span className="block text-base">{title}</span>
        <span className="mt-1 block text-sm font-bold">{note}</span>
      </span>
    </Link>
  );
}
