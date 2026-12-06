import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { p, say, type Lang, type Pack } from "@/content/lang";
import { useA11y } from "@/lib/prefs";

export const Route = createFileRoute("/poster")({
  head: () => ({ meta: [{ title: "Community poster | VoteVoice Nigeria" }] }),
  component: PosterPage,
});

type Panel = {
  image: string;
  bar: string;
  title: Pack;
  body: Pack;
};

const PANELS: Panel[] = [
  {
    image: "/poster/queue.jpg",
    bar: "bg-green",
    title: p("1. Go to your own unit", "1. Go your own unit", "1. Gaa ebe nke gị", "1. Je rukunin ka", "1. Lọ sí ibi tìrẹ"),
    body: p(
      "Your unit is printed on your PVC. Vote there, not at a shorter queue. Take the real card with you. If you are in the queue by 2:30 in the afternoon, you still vote.",
      "Your unit dey for your PVC. Vote there, no be for shorter queue. Carry the real card. If you don dey queue by 2:30 afternoon, you still go vote.",
      "Ebe gị ka e dere na PVC gị. Tụọ vootu n'ebe ahụ, ọ bụghị ebe ahịrị dị mkpụmkpụ. Were ezigbo kaadị. Ọ bụrụ na ị nọ n'ahịrị n'elekere abụọ na ọkara, ị ka ga-atụ vootu.",
      "Rukunin ka ana bugawa a kan PVC. Ka jefa ƙuri'a a can, ba a wuri mai gajeren layi ba. Ɗauki katin na gaske. Idan ka na layi a 2:30 na rana, za ka iya jefa ƙuri'a.",
      "Ibi rẹ wà lórí PVC rẹ. Dìbò níbẹ̀, kì í ṣe ní ibi tí ìlà kúkúrú wà. Mú káàdì gidi. Bí o bá wà nínú ìlà ní 2:30 ọ̀sán, o ṣì le dìbò.",
    ),
  },
  {
    image: "/poster/card.jpg",
    bar: "bg-sun",
    title: p("2. An official scans your card", "2. Official go scan your card", "2. Onye ọrụ na-enyocha kaadị", "2. Jami'i yana duba katin", "2. Òṣìṣẹ́ ń ṣàyẹ̀wò káàdì"),
    body: p(
      "The official scans your PVC on the BVAS device. No PVC, no vote. Do not buy a card. Do not pay anyone who says they will add your name.",
      "Official go scan your PVC for BVAS device. No PVC, no vote. No buy card. No pay anybody wey talk say dem go add your name.",
      "Onye ọrụ na-enyocha PVC gị na ngwaọrụ BVAS. PVC adịghị, vootu adịghị. Azụla kaadị. Akwụla onye ọ bụla kwuru na ọ ga-etinye aha gị ego.",
      "Jami'i yana duba PVC ɗinka a na'urar BVAS. Babu PVC, babu ƙuri'a. Kada ka saya kati. Kada ka biya wanda ya ce zai saka sunanka.",
      "Òṣìṣẹ́ ń ṣàyẹ̀wò PVC rẹ lórí ẹ̀rọ BVAS. PVC kò sí, ìdìbò kò sí. Má ra káàdì. Má sanwó fún ẹni tí ó ní òun á fi orúkọ rẹ sí i.",
    ),
  },
  {
    image: "/poster/finger.jpg",
    bar: "bg-sky",
    title: p("3. Finger, then face if needed", "3. Finger first, face if e fail", "3. Mkpịsị aka, wee bụrụ ihu", "3. Yatsa, sai fuska idan ya kamata", "3. Ìka, lẹ́yìn náà ojú"),
    body: p(
      "Place your finger on the BVAS device. If it does not match, the official uses your face on the same device. If both fail, you are not accredited and you cannot vote. Your phone cannot do this check.",
      "Put your finger for BVAS device. If e no match, official go use your face for the same device. If the two fail, dem no go accredit you and you no go vote. Your phone no fit do this check.",
      "Tinye mkpịsị aka gị na ngwaọrụ BVAS. Ọ bụrụ na ọ dabaghị, onye ọrụ na-eji ihu gị na otu ngwaọrụ ahụ. Ọ bụrụ na ha abụọ ada, a naghị anabata gị, ị gaghị atụ vootu. Ekwentị gị enweghị ike ime nke a.",
      "Saka yatsarka a kan na'urar BVAS. Idan bai dace ba, jami'i zai yi amfani da fuskarka a wannan na'urar. Idan duka biyun sun kasa, ba a tabbatar da kai ba kuma ba za ka iya jefa ƙuri'a ba. Wayarka ba za ta iya yin wannan dubawa ba.",
      "Fi ìka rẹ sórí ẹ̀rọ BVAS. Bí kò bá bá mu, òṣìṣẹ́ a lo ojú rẹ lórí ẹ̀rọ kan náà. Bí méjèèjì bá kùnà, wọn kò fìdí ọ̀ rẹ múlẹ̀, o kò sì le dìbò. Fóònù rẹ kò lè ṣe àyẹ̀wò yìí.",
    ),
  },
  {
    image: "/poster/booth.jpg",
    bar: "bg-clay",
    title: p("4. Mark the ballot alone", "4. Mark the ballot alone", "4. Kaa akwụkwọ vootu naanị gị", "4. Yi alama a takarda ka kaɗai", "4. Ṣàmì sí ìwé ìdìbò nìkan"),
    body: p(
      "You receive a ballot that an official has signed and stamped. Thumbprint in the private cubicle. The symbols in this picture are made up. They are not real parties. Do not photograph your ballot. Never sell your vote.",
      "You go collect ballot wey official sign and stamp. Thumbprint for the private place. The symbols for this picture na make-up. Dem no be real party. No snap your ballot. No sell your vote.",
      "Ị na-enweta akwụkwọ vootu nke onye ọrụ bịanyere aka ma mee stamp. Tinye mkpịsị aka n'ime ime. Ihe nnọchianya dị na foto a abụghị ezigbo otu. E see akwụkwọ vootu gị foto. E ree vootu gị.",
      "Ka karɓi takardar ƙuri'a da jami'i ya sa hannu kuma ya buga. Danna yatsa a asirce. Alamomin da ke cikin hoton ba na gaskiya ba ne. Ba ƙungiyoyi na gaske ba ne. Kada ka ɗauki hoton takardarka. Kada ka sayar da ƙuri'arka.",
      "Wọ́n fún ọ ní ìwé ìdìbò tí òṣìṣẹ́ ti fọwọ́ sí tí wọ́n sì ti tẹ̀. Tẹ ìka ní ìkọ̀kọ̀. Àwọn àmì inú àwòrán yìí kì í ṣe ti òtítọ́. Wọn kì í ṣe ẹgbẹ́ gidi. Má ya àwòrán ìwé rẹ. Má ta ìbò rẹ.",
    ),
  },
  {
    image: "/poster/box.jpg",
    bar: "bg-green",
    title: p("5. Fold it and drop it in", "5. Fold am, drop am", "5. Kpụchie ya, tụba ya", "5. Nade shi, saka shi", "5. Ká a, jù ú sí i"),
    body: p(
      "Fold the paper so the mark is inside. Drop it in the ballot box yourself. No one should see how you marked it.",
      "Fold the paper make the mark dey inside. Na you go drop am for ballot box. Nobody suppose see how you mark am.",
      "Kpụchaa akwụkwọ ka akara dị n'ime. Tụba ya n'igbe vootu n'onwe gị. Onweghị onye kwesịrị ịhụ otú i siri kaa ya.",
      "Nade takardar don alamar ta kasance a ciki. Kai da kanka ka saka ta cikin akwatin ƙuri'a. Kada kowa ya ga yadda ka yi alama.",
      "Ka ìwé náà kí àmì wà nínú. Ìwọ fúnra rẹ ni kí o jù ú sí àpótí. Kò yẹ kí ẹnikẹ́ni rí bí o ṣe yàn.",
    ),
  },
  {
    image: "/poster/sheet.jpg",
    bar: "bg-sun",
    title: p("6. A sheet is posted at the unit", "6. Dem go post sheet for the unit", "6. A na-etinye mpempe akwụkwọ n'ebe ahụ", "6. Ana manna takarda a rukunin", "6. Wọ́n ń fi ìwé sí ibi náà"),
    body: p(
      "Counting happens in the open. You may stay and watch. A sheet is posted at the unit. A chat message does not announce a winner. This poster does not show any result.",
      "Counting dey happen for open. You fit stay watch. Dem go post a sheet for the unit. Chat message no dey announce winner. This poster no show any result.",
      "A na-agụ vootu n'ihu ọha. Ị nwere ike ịnọ kwụọ. A na-etinye mpempe akwụkwọ n'ebe ahụ. Ozi chat anaghị ekwupụta onye meriri. Posta a anaghị egosi nsonaazụ ọ bụla.",
      "Ana ƙirga a fili. Za ka iya zama ka kalla. Ana manna takarda a rukunin. Saƙon hira baya sanar da wanda ya yi nasara. Wannan hoton baya nuna wani sakamako.",
      "Wọ́n ń ka ìdìbò ní gbangba. O lè dúró kí o wò. Wọ́n ń fi ìwé sí ibi náà. Ìránṣẹ́ ìjíròrò kì í kéde ẹni tí ó borí. Póstà yìí kò fi èsì kankan hàn.",
    ),
  },
  {
    image: "/poster/helper.jpg",
    bar: "bg-sky",
    title: p("7. Help, if you choose it", "7. Help, if you want am", "7. Enyemaka, ọ bụrụ na ị họọrọ ya", "7. Taimako, idan ka zaɓa shi", "7. Ìrànlọ́wọ́, bí o bá yàn án"),
    body: p(
      "Your vote is secret. No one can force you. If you need help because of a disability, you may bring an assistant you choose. The assistant must not tell anyone how you voted.",
      "Your vote na secret. Nobody fit force you. If you need help because of disability, you fit carry assistant wey you choose. The assistant no suppose tell anybody how you vote.",
      "Vootu gị bụ nzuzo. Onweghị onye nwere ike ịmanye gị. Ọ bụrụ na ị chọrọ enyemaka n'ihi nkwarụ, ị nwere ike iweta onye enyemaka ị họọrọ. Onye enyemaka agaghị agwa mmadụ otú i siri tụọ vootu.",
      "Ƙuri'arka sirri ce. Babu wanda zai iya tilasta maka. Idan kana buƙatar taimako saboda nakasa, za ka iya kawo mataimaki da ka zaɓa. Mataimakin bai kamata ya gaya wa kowa yadda ka jefa ƙuri'a ba.",
      "Ìbò rẹ jẹ́ àṣírí. Kò sí ẹni tó lè fipá mú ọ. Bí o bá nílò ìrànlọ́wọ́ nítorí àìlera, o lè mú olùrànlọ́wọ́ tí o yàn. Olùrànlọ́wọ́ kò gbọ́dọ̀ sọ fún ẹnikẹ́ni bí o ṣe dìbò.",
    ),
  },
];

function PosterPage() {
  const [prefs] = useA11y();
  const lang = prefs.lang;
  const banner = say(
    p(
      "Our community poster",
      "Our community poster",
      "Posta obodo anyị",
      "Hoton al'ummarmu",
      "Póstà àgbègbè wa",
    ),
    lang,
  );
  const title = say(
    p(
      "How to vote, for your community",
      "How to vote, for your community",
      "Otú e si atụ vootu, maka obodo gị",
      "Yadda ake jefa ƙuri'a, ga al'ummarka",
      "Bí a ṣe ń dìbò, fún àgbègbè rẹ",
    ),
    lang,
  );
  const lead = say(
    p(
      "A long poster. Read it, listen to each part, share it, or print it. Cartoon pictures. Education only. Not a ruling. Not a party.",
      "Long poster. Read am, listen to each part, share am, or print am. Cartoon pictures. Education only. E no be ruling. E no be party.",
      "Posta dị ogologo. Gụọ ya, gee nti n'akụkụ ọ bụla, kesaa ya, ma ọ bụ bie ya. Foto cartoon. Naanị mmụta. Ọ bụghị mkpebi. Ọ bụghị otu.",
      "Hoto dogo. Karanta shi, saurari kowane bangare, raba shi, ko buga shi. Hotunan cartoon. Ilimi kaɗai. Ba hukunci ba. Ba ƙungiya ba.",
      "Póstà gígùn. Ka á, gbọ́ apá kọ̀ọ̀kan, pín in, tàbí tẹ̀ ẹ́. Àwòrán cartoon. Ẹ̀kọ́ nìkan. Kì í ṣe ìdájọ́. Kì í ṣe ẹgbẹ́.",
    ),
    lang,
  );
  const practice = say(p("Practise the finger scan", "Practise the finger scan", "Meọ nyocha mkpịsị aka", "Yi atisayen duban yatsa", "Ṣe àdánwò ìṣàyẹ̀wò ìka"), lang);
  const close = say(
    p(
      "VoteVoice Nigeria, a prototype by HIMForward Synaptix Limited, Enugu. Independent. Not affiliated with or endorsed by INEC. Always confirm with inecnigeria.org.",
      "VoteVoice Nigeria, na prototype by HIMForward Synaptix Limited, Enugu. Independent. INEC no endorse am. Always confirm for inecnigeria.org.",
      "VoteVoice Nigeria, ihe ngosi nke HIMForward Synaptix Limited, Enugu. Onwe ya. INEC anabataghị ya. Na-akwado ya na inecnigeria.org.",
      "VoteVoice Nigeria, samfuri ne na HIMForward Synaptix Limited, Enugu. Mai zaman kansa. INEC bai amince da shi ba. Tabbatar da shi a inecnigeria.org.",
      "VoteVoice Nigeria, àpẹẹrẹ láti ọwọ́ HIMForward Synaptix Limited, Enugu. Òmìnira. INEC kò fọwọ́ sí i. Jẹ́rìísí lórí inecnigeria.org.",
    ),
    lang,
  );

  return (
    <div className="flex flex-col gap-4">
      <h1 className="no-print font-serif text-4xl font-black leading-tight">{banner}</h1>
      <p className="no-print text-lg leading-relaxed" data-read>
        {lead}
      </p>
      <img
        src={`/poster/long-${lang}.jpg?v=3`}
        alt={banner}
        className="poster-long w-full rounded-card border border-line"
      />
      <div className="no-print grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button type="button" className="min-h-16 rounded-full border-4 border-ink bg-green text-xl font-black text-on-green" onClick={() => void sharePoster(title)}>
            {say(p("Tap to share", "Tap to share", "Pịa ka ị kesaa", "Danna ka raba", "Tẹ kí o pín"), lang)} →
          </button>
          <a className="flex min-h-16 items-center justify-center rounded-full border-4 border-ink bg-sun text-xl font-black text-on-sun" href={`/poster/print-${lang}.pdf`} target="_blank" rel="noreferrer">
            {say(p("Tap to print", "Tap to print", "Pịa ka ị bie", "Danna ka buga", "Tẹ kí o tẹ̀"), lang)} →
          </a>
        </div>
      <p className="no-print text-base font-semibold leading-relaxed">{close}</p>
      <PosterAudio lang={lang} />
      <Link to="/practice" className="no-print flex min-h-16 items-center justify-center rounded-full border-2 border-green text-xl font-bold text-green">
        {practice}
      </Link>
    </div>
  );
}

function PosterAudio({ lang }: { lang: Lang }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const ready = lang === "en" || lang === "pcm";
  const label = say(
    p(
      playing ? "Stop" : "Play the poster",
      playing ? "Stop" : "Play the poster",
      playing ? "Kwụsị" : "Kpọọ posta",
      playing ? "Tsaya" : "Kunna hoton",
      playing ? "Dúró" : "Gbọ́ póstà",
    ),
    lang,
  );
  const note = say(
    p(
      "At the end. Press the green button. It reads every step, one by one.",
      "Na the end. Press the green button. E go read every step, one by one.",
      "N'ikpeazụ. Pịa bọtịnụ akwụkwọ ndụ. Ọ na-agụ nzọụkwụ ọ bụla, otu otu.",
      "A ƙarshe. Danna koren kore. Yana karanta kowane mataki, ɗaya ɗaya.",
      "Ní òpin. Tẹ bọ́tìnì aláwọ̀ ewé. Ó ń ka ìgbésẹ̀ kọ̀ọ̀kan, ọ̀kọ̀ọ̀kan.",
    ),
    lang,
  );
  return (
    <section className="no-print rounded-card border-4 border-green bg-card p-4">
      <h2 className="font-serif text-3xl font-black">{say(p("Listen to the poster", "Listen to the poster", "Gee posta nti", "Saurari hoton", "Gbọ́ póstà"), lang)}</h2>
      {ready ? (
        <>
          <p className="mt-2 text-lg font-semibold leading-relaxed">{note}</p>
          <button
            type="button"
            className="listen-btn mt-3"
            aria-pressed={playing}
            onClick={() => {
              const node = audio.current;
              if (!node) return;
              if (playing) {
                node.pause();
                setPlaying(false);
                return;
              }
              void node.play();
              setPlaying(true);
            }}
          >
            {label}
          </button>
          <audio
            ref={audio}
            preload="metadata"
            src={lang === "pcm" ? "/audio/poster-pcm.mp3" : "/audio/poster-en.mp3"}
            onEnded={() => setPlaying(false)}
          />
        </>
      ) : (
        <p className="mt-3 text-base font-semibold text-muted">Voice coming soon</p>
      )}
    </section>
  );
}

async function sharePoster(title: string) {
  const payload = {
    title,
    text: "How to vote in Nigeria. Education only. Confirm at inecnigeria.org. VoteVoice Nigeria.",
    url: window.location.href,
  };
  if (navigator.share) {
    try {
      await navigator.share(payload);
      return;
    } catch {
      /* user cancelled or share failed */
    }
  }
  await navigator.clipboard.writeText(`${payload.text} ${payload.url}`);
}
