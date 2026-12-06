import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { inputClass, Listen } from "@/components/blocks";
import { channelServer } from "@/lib/civic.functions";
import { p, say } from "@/content/lang";
import { t } from "@/content/ui";
import { useA11y } from "@/lib/prefs";

const SAMPLES = [
  p(
    "What do I bring on election day?",
    "Wetin I go carry for election day?",
    "Gịnị ka m ga-eweta n'ụbọchị ntuliaka?",
    "Me zan kai a ranar zaɓe?",
    "Kí ni kí n gbé lọ lọ́jọ́ ìdìbò?",
  ),
  p(
    "I fit vote if I no get PVC?",
    "I fit vote if I no get PVC?",
    "Enwere m ike ịtụ vootu ma ọ bụrụ na PVC adịghị?",
    "Zan iya jefa ƙuri'a idan ba ni da PVC?",
    "Ṣé mo lè dìbò bí PVC kò bá sí?",
  ),
] as const;

export const Route = createFileRoute("/channels")({
  head: () => ({ meta: [{ title: "Ask by message | VoteVoice Nigeria" }] }),
  component: ChannelsPage,
});

function ChannelsPage() {
  const [prefs] = useA11y();
  const lang = prefs.lang;
  const [text, setText] = useState("");
  const [incoming, setIncoming] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const explain = say(
    p(
      "The incoming message does not come from WhatsApp by itself. This app is not linked to WhatsApp or to your phone number. You type the words, or you tap a sample. Those words are the incoming message. This page then writes a short reply from the saved facts. The reply is not a ruling. No phone number is kept.",
      "The incoming message no dey come from WhatsApp by itself. This app no connect to WhatsApp or your phone number. You type the words, or you tap a sample. Those words na the incoming message. This page go write short reply from the saved facts. The reply no be ruling. Dem no keep phone number.",
      "Ozi na-abata anaghị esi na WhatsApp n'onwe ya. Ngwa a ejikọtaghị na WhatsApp ma ọ bụ nọmba ekwentị gị. Ị na-ede okwu, ma ọ bụ ị pịa ihe nlele. Okwu ndị ahụ bụ ozi na-abata. Ibe a na-ede nzaghachi dị mkpụmkpụ site na eziokwu echekwara. Nzaghachi abụghị mkpebi. A naghị edebe nọmba ekwentị.",
      "Saƙon da ke shigowa baya zuwa daga WhatsApp da kansa. Wannan manhaja ba ta haɗe da WhatsApp ko lambar wayarka. Ka rubuta kalmomi, ko ka danna samfur. Waɗannan kalmomi su ne saƙon shigowa. Wannan shafi yana rubuta amsa ta gajere daga bayanan da aka ajiye. Amsar ba hukunci ba ce. Ba a ajiye lambar waya ba.",
      "Ìránṣẹ́ tí ń wọlé kì í dé láti WhatsApp fúnra rẹ̀. Ètò yìí kò sopọ̀ mọ́ WhatsApp tàbí nọ́mbà fóònù rẹ. O kọ àwọn ọ̀rọ̀, tàbí o tẹ àpẹẹrẹ. Àwọn ọ̀rọ̀ yẹn ni ìránṣẹ́ tí ń wọlé. Ojú ìwé yìí a kọ ìdáhùn kúkúrú láti inú àwọn òtítọ́ tí a fi pamọ́. Ìdáhùn kì í ṣe ìdájọ́. A kò fi nọ́mbà fóònù pamọ́.",
    ),
    lang,
  );

  function send(message: string) {
    const raw = message.trim();
    if (!raw || busy) return;
    setText(raw);
    setIncoming(raw);
    setReply("");
    setBusy(true);
    void channelServer({ data: { text: raw, lang, company: "" } })
      .then((result) => setReply(result.ok ? result.reply : say(p("Blocked or too many tries.", "E block am, or you try too much.", "A gbochiri ya, ma ọ bụ ị nwara oke.", "An toshe shi, ko ka gwada sosai.", "A dí i, tàbí o gbìyànjú púpọ̀."), lang)))
      .catch(() => setReply(say(p("The reply did not come. Try again.", "The reply no come. Try again.", "Nzaghachi abịaghị. Nwaa ọzọ.", "Amsa bai zo ba. Sake gwada.", "Ìdáhùn kò dé. Gbìyànjú lẹ́ẹ̀kan sí i."), lang)))
      .finally(() => setBusy(false));
  }

  return (
    <div className="flex flex-col gap-4">
      <figure>
        <img src="/intro/whatsapp.jpg" alt="" className="art rumour-bob h-56 w-full rounded-card object-cover object-left" />
        <figcaption className="mt-2 text-lg font-bold leading-snug">
          {say(
            p(
              "A picture of someone with a phone. Not a live WhatsApp.",
              "Na picture of person with phone. E no be live WhatsApp.",
              "Foto onye nwere ekwentị. Ọ bụghị WhatsApp dị ndụ.",
              "Hoton mutum mai waya. Ba WhatsApp mai rai ba.",
              "Àwòrán ẹni tó ní fóònù. Kì í ṣe WhatsApp tó ń ṣiṣẹ́.",
            ),
            lang,
          )}
        </figcaption>
      </figure>
      <h1 className="font-serif text-3xl">
        {say(p("Where the message comes from", "Where the message dey come from", "Ebe ozi si abịa", "Inda saƙon ke fitowa", "Ibì tí ìránṣẹ́ ti ń wá"), lang)}
      </h1>
      <p className="text-lg leading-relaxed" data-read>
        {explain}
      </p>
      <Listen text={explain} lang={lang} />
      <div className="flex flex-col gap-2">
        {SAMPLES.map((sample) => {
          const line = say(sample, lang);
          return (
            <button key={line} type="button" className="min-h-14 rounded-card border border-line bg-card px-4 text-left text-lg font-bold" disabled={busy} onClick={() => send(line)}>
              {line}
            </button>
          );
        })}
      </div>
      <label className="flex flex-col gap-1 text-lg font-bold">
        {say(p("Or type the incoming message", "Or type the incoming message", "Ma ọ bụ dee ozi na-abata", "Ko rubuta saƙon shigowa", "Tàbí kọ ìránṣẹ́ tí ń wọlé"), lang)}
        <textarea className={`${inputClass} min-h-24 text-lg`} value={text} maxLength={500} onChange={(event) => setText(event.target.value)} />
      </label>
      <button type="button" className="min-h-14 rounded-full border border-green text-lg font-black text-green disabled:opacity-60" disabled={busy || text.trim().length === 0} onClick={() => send(text)}>
        {busy
          ? say(p("The reply is coming", "Reply dey come", "Nzaghachi na-abịa", "Amsa tana zuwa", "Ìdáhùn ń bọ̀"), lang)
          : say(p("Send this message in", "Send this message in", "Zipu ozi a", "Aika wannan saƙo", "Fi ìránṣẹ́ yìí ránṣẹ́"), lang)}
      </button>
      {incoming ? (
        <div className="flex flex-col gap-3" aria-live="polite">
          <p className="max-w-[85%] self-start rounded-card bg-card px-4 py-3 text-lg leading-relaxed">
            <span className="block text-sm font-bold text-muted">{say(p("Incoming, from you or a sample", "Incoming, from you or sample", "Na-abata, site n'aka gị ma ọ bụ nlele", "Shigowa, daga gare ka ko samfur", "Ń wọlé, láti ọ̀dọ̀ rẹ tàbí àpẹẹrẹ"), lang)}</span>
            {incoming}
          </p>
          {reply ? (
            <p className="max-w-[85%] self-end rounded-card bg-sage px-4 py-3 text-lg leading-relaxed">
              <span className="block text-sm font-bold">{say(p("Reply from saved facts", "Reply from saved facts", "Nzaghachi site na eziokwu echekwara", "Amsa daga bayanan da aka ajiye", "Ìdáhùn láti inú òtítọ́ tí a fi pamọ́"), lang)}</span>
              {reply}
              <span className="mt-2 block text-sm text-muted">{reply.length} · {t(lang, "notRuling")}</span>
            </p>
          ) : null}
        </div>
      ) : null}
      <details className="rounded-card border border-line bg-card p-4 text-sm leading-relaxed">
        <summary className="cursor-pointer text-base font-bold">
          {say(p("For a phone company, later", "For phone company, later", "Maka ụlọ ọrụ ekwentị, mgbe ọzọ", "Ga kamfanin waya, daga baya", "Fún ilé-iṣẹ́ fóònù, lọ́jọ́ mìíràn"), lang)}
        </summary>
        <p className="mt-2">POST /api/channels/webhook</p>
        <p className="mt-1">{`{ "text": "...", "voice_transcript": "...", "channel": "sms" }`}</p>
        <p className="mt-1">A voice note must already be words. Audio is not stored. If CHANNEL_WEBHOOK_TOKEN is set, send it as x-channel-token. This door is not open to WhatsApp on this phone.</p>
      </details>
    </div>
  );
}
