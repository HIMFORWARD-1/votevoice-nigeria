import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/content/lang";
import { p, say } from "@/content/lang";
import { t } from "@/content/ui";
import { VOICE_LINES } from "@/content/voice-lines";

type Rec = {
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
};

export function canSpeak(lang: Lang): boolean {
  return lang === "en" || lang === "pcm";
}

function pickVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | undefined {
  const voices = synth.getVoices();
  return (
    voices.find((v) => v.lang.replace("_", "-").toLowerCase() === "en-ng") ??
    voices.find((v) => /^en[-_](gb|us)/i.test(v.lang) && v.localService) ??
    voices.find((v) => /^en/i.test(v.lang))
  );
}

/** Speak with the phone voice. Long text is split into sentences, because Android Chrome can stop long utterances silently. */
export function speak(text: string, lang: Lang, onDone?: () => void) {
  if (!canSpeak(lang) || typeof window === "undefined" || !window.speechSynthesis) {
    onDone?.();
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const parts = text
    .match(/[^.!?]+[.!?]*/g)
    ?.map((s) => s.trim())
    .filter(Boolean) ?? [text];
  const voice = pickVoice(synth);
  parts.forEach((part, i) => {
    const utter = new SpeechSynthesisUtterance(part);
    utter.lang = voice?.lang ?? "en-NG";
    if (voice) utter.voice = voice;
    utter.rate = 0.9;
    if (i === parts.length - 1) {
      utter.onend = () => onDone?.();
      utter.onerror = () => onDone?.();
    }
    synth.speak(utter);
  });
  synth.resume();
}

// Recorded voice clips by card id. ig-1..ig-7 and the first eight Hausa clips are human recordings; ig-gen-* are generated (Gemini TTS, female voice Achernar, ASR-checked);
// Pidgin pcm-* are generated (Meta MMS pcm, male);
// Yoruba (male voice, Meta MMS) and the other Hausa clips (female voice, Murya / Gemini TTS) are generated. See docs/VOICE_CLIPS.md.
const CLIPS: Record<string, Partial<Record<Lang, string>>> = {
  "reg-who": {
    pcm: "/audio/pcm-1.mp3",
    ig: "/audio/ig-1.mp3",
    ha: "/audio/ha-1.mp3?v=3",
    yo: "/audio/yo-1.mp3",
  },
  "reg-where": {
    pcm: "/audio/pcm-2.mp3",
    ig: "/audio/ig-2.mp3",
    ha: "/audio/ha-2.mp3?v=3",
    yo: "/audio/yo-2.mp3",
  },
  "reg-bring": {
    pcm: "/audio/pcm-3.mp3",
    ig: "/audio/ig-3.mp3",
    ha: "/audio/ha-5.mp3?v=3",
    yo: "/audio/yo-3.mp3",
  },
  "pvc-collect": {
    pcm: "/audio/pcm-4.mp3",
    ig: "/audio/ig-4.mp3",
    ha: "/audio/ha-6.mp3?v=3",
    yo: "/audio/yo-4.mp3",
  },
  "pvc-lost": {
    ig: "/audio/ig-gen-pvc-lost.mp3?v=4",
    pcm: "/audio/pcm-5.mp3",
    ha: "/audio/ha-9.mp3",
    yo: "/audio/yo-5.mp3",
  },
  "pvc-vote": { ig: "/audio/ig-gen-pvc-vote.mp3?v=4", pcm: "/audio/pcm-6.mp3", ha: "/audio/ha-10.mp3", yo: "/audio/yo-6.mp3" },
  transfer: {
    ig: "/audio/ig-gen-transfer.mp3?v=4",
    pcm: "/audio/pcm-7.mp3",
    ha: "/audio/ha-11.mp3",
    yo: "/audio/yo-7.mp3",
  },
  unit: { ig: "/audio/ig-gen-unit.mp3?v=5", pcm: "/audio/pcm-8.mp3", ha: "/audio/ha-12.mp3", yo: "/audio/yo-8.mp3" },
  hours: {
    ig: "/audio/ig-gen-hours.mp3?v=4",
    pcm: "/audio/pcm-9.mp3",
    ha: "/audio/ha-13.mp3",
    yo: "/audio/yo-9.mp3",
  },
  steps: {
    pcm: "/audio/pcm-10.mp3",
    ig: "/audio/ig-5.mp3",
    ha: "/audio/ha-3.mp3?v=3",
    yo: "/audio/yo-10.mp3",
  },
  bvas: {
    ig: "/audio/ig-gen-bvas.mp3?v=4",
    pcm: "/audio/pcm-11.mp3",
    ha: "/audio/ha-14.mp3",
    yo: "/audio/yo-11.mp3",
  },
  secret: {
    pcm: "/audio/pcm-12.mp3",
    ig: "/audio/ig-6.mp3",
    ha: "/audio/ha-7.mp3?v=3",
    yo: "/audio/yo-12.mp3",
  },
  weather: {
    ig: "/audio/ig-gen-weather.mp3?v=4",
    pcm: "/audio/pcm-13.mp3",
    ha: "/audio/ha-15.mp3",
    yo: "/audio/yo-13.mp3",
  },
  force: { ig: "/audio/ig-gen-force.mp3?v=4", pcm: "/audio/pcm-14.mp3", ha: "/audio/ha-16.mp3", yo: "/audio/yo-14.mp3" },
  assist: { ig: "/audio/ig-gen-assist.mp3?v=4", pcm: "/audio/pcm-15.mp3", ha: "/audio/ha-17.mp3", yo: "/audio/yo-15.mp3" },
  women: { ig: "/audio/ig-gen-women.mp3?v=4", pcm: "/audio/pcm-16.mp3", ha: "/audio/ha-18.mp3", yo: "/audio/yo-16.mp3" },
  observers: { ig: "/audio/ig-gen-observers.mp3?v=4", pcm: "/audio/pcm-17.mp3", ha: "/audio/ha-19.mp3", yo: "/audio/yo-17.mp3" },
  report: { ig: "/audio/ig-gen-report.mp3?v=4", pcm: "/audio/pcm-18.mp3", ha: "/audio/ha-20.mp3", yo: "/audio/yo-18.mp3" },
  older: {
    pcm: "/audio/pcm-19.mp3",
    ig: "/audio/ig-7.mp3",
    ha: "/audio/ha-8.mp3?v=3",
    yo: "/audio/yo-19.mp3",
  },
  see: { ig: "/audio/ig-gen-see.mp3?v=4", pcm: "/audio/pcm-20.mp3", ha: "/audio/ha-4.mp3?v=3", yo: "/audio/yo-20.mp3" },
  read: {
    ig: "/audio/ig-gen-read.mp3?v=4",
    pcm: "/audio/pcm-21.mp3",
    ha: "/audio/ha-21.mp3",
    yo: "/audio/yo-21.mp3",
  },
  walk: { ig: "/audio/ig-gen-walk.mp3?v=4", pcm: "/audio/pcm-22.mp3", ha: "/audio/ha-22.mp3", yo: "/audio/yo-22.mp3" },
};

/** Stable key for a spoken text, so a recorded clip can be matched to the exact words on screen. */
export function voiceKey(text: string): string {
  const clean = text.normalize("NFC").replace(/\s+/g, " ").trim();
  let h = 0x811c9dc5;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** The recorded clip for this text, if any: first the card clips, then clips matched by exact text. */
export function clipFor(text: string, lang: Lang, clip?: string): string | undefined {
  return (clip ? CLIPS[clip]?.[lang] : undefined) ?? VOICE_LINES[`${lang}:${voiceKey(text)}`];
}

export function stopSpeak() {
  if (typeof window === "undefined") return;
  window.speechSynthesis?.cancel();
}

export function Listen({ text, lang, clip }: { text: string; lang: Lang; clip?: string }) {
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLAudioElement | null>(null);
  const spoken = lang === "en" || lang === "pcm";
  // Recorded clips play for their own language. English, and Pidgin text without a clip, use the phone's voice.
  const src = clipFor(text, lang, clip);
  if (import.meta.env.DEV && typeof window !== "undefined") {
    const w = window as unknown as {
      __vvListen?: Map<string, { lang: Lang; text: string; clip?: string; src?: string }>;
    };
    (w.__vvListen ??= new Map()).set(`${lang}:${text}`, { lang, text, clip, src });
  }

  useEffect(() => {
    setOn(false);
    ref.current?.pause();
  }, [src, lang]);

  if (!spoken && !src) {
    return <p className="mt-3 text-base font-semibold text-muted">Voice coming soon</p>;
  }

  if (src) {
    return (
      <div className="mt-3 flex flex-col gap-2">
        <button
          type="button"
          className="listen-btn"
          aria-pressed={on}
          aria-label={t(lang, "listen")}
          onClick={() => {
            const audio = ref.current;
            if (!audio) return;
            if (!audio.paused) {
              audio.pause();
              setOn(false);
              return;
            }
            setFailed(false);
            audio.play().then(
              () => setOn(true),
              () => {
                // Retry once after reloading the source (helps after a network change or an old cached response).
                audio.load();
                audio.play().then(
                  () => setOn(true),
                  () => {
                    setOn(false);
                    setFailed(true);
                  },
                );
              },
            );
          }}
        >
          <SpeakerMark />
          <span>{on ? t(lang, "stop") : t(lang, "listen")}</span>
        </button>
        {on ? (
          <p className="text-base font-semibold" role="status">
            {t(lang, "playing")}
          </p>
        ) : null}
        {failed ? (
          <p className="text-base font-semibold" role="status">
            Sorry, the voice could not play. Check your internet and try again.
          </p>
        ) : null}
        <audio
          ref={ref}
          src={src}
          preload="none"
          onEnded={() => setOn(false)}
          onPause={() => setOn(false)}
          onError={() => {
            setOn(false);
            setFailed(true);
          }}
          className="sr-only"
        />
      </div>
    );
  }

  return (
    <div className="mt-3 flex flex-col gap-2">
      <button
        type="button"
        className="listen-btn"
        aria-pressed={on}
        aria-label={t(lang, "listen")}
        onClick={() => {
          if (on) {
            stopSpeak();
            setOn(false);
            return;
          }
          setOn(true);
          speak(text, lang, () => setOn(false));
          // Safety net: some phones never fire the end event.
          window.setTimeout(() => setOn(false), Math.min(60000, 3000 + text.length * 90));
        }}
      >
        <SpeakerMark />
        <span>{on ? t(lang, "stop") : t(lang, "listen")}</span>
      </button>
      {on ? (
        <p className="text-base font-semibold" role="status">
          {t(lang, "playing")}
        </p>
      ) : null}
    </div>
  );
}

export function Checking() {
  return (
    <span className="inline-flex items-center justify-center gap-2">
      <span className="spin" aria-hidden="true" />
      Checking…
    </span>
  );
}

export const TRY_AGAIN = "Sorry, please try again";

export function withTimeout<T>(work: Promise<T>, ms = 15000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error("timeout")), ms);
    work.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        window.clearTimeout(timer);
        reject(error instanceof Error ? error : new Error("failed"));
      },
    );
  });
}

const TRIAL: Record<Lang, string> = {
  en: "/audio/trial-en.mp3",
  pcm: "/audio/trial-pcm.mp3",
  ig: "/audio/trial-ig.mp3",
  ha: "/audio/trial-ha.mp3",
  yo: "/audio/trial-yo.mp3",
};

export function TrialVoice({ lang }: { lang: Lang }) {
  const note = say(
    p(
      "Press play. Nigerian English voice.",
      "Press play. Nigerian English voice dey read the Pidgin.",
      "Pịa play. Olu nnwale. Ọ bụrụ na ọ dịghị ka Igbo, kwuo ya.",
      "Danna play. Muryar gwaji. Idan ba ya kama da Hausa ba, faɗa.",
      "Tẹ play. Ohùn ìdánwò. Bí kò bá dàbí Yorùbá, sọ bẹ́ẹ̀.",
    ),
    lang,
  );
  const line = say(
    p(
      "You still vote. Tell an official. You may go first.",
      "You still dey vote. Tell official. You fit go first.",
      "Ị ka na-atụ vootu. Gwa onye ọrụ. Ị nwere ike ịbụ onye mbụ.",
      "Har yanzu kana jefa ƙuri'a. Gaya wa jami'i. Za ka iya zuwa gaba.",
      "O ṣì ń dìbò. Sọ fún òṣìṣẹ́. O lè lọ sí iwájú.",
    ),
    lang,
  );
  return (
    <figure className="rounded-card border border-line bg-card p-4">
      <figcaption className="text-lg font-bold leading-snug">{note}</figcaption>
      <p className="mt-2 text-lg leading-relaxed">{line}</p>
      <audio key={lang} className="mt-3 w-full" controls preload="none" src={TRIAL[lang]}>
        {line}
      </audio>
    </figure>
  );
}

function SpeakerMark() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9.5v5h3.2L12 18.2V5.8L7.2 9.5H4z" fill="currentColor" />
      <path
        d="M15.2 9.2a3.6 3.6 0 0 1 0 5.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M17.6 7a6.4 6.4 0 0 1 0 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function useMic(
  onText: (value: string) => void,
  lang: Lang,
  onHearing?: (on: boolean) => void,
  onUnsupported?: () => void,
): { start: () => void; allowed: boolean } {
  const allowed = lang === "en" || lang === "pcm";
  return {
    allowed,
    start: () => {
      if (!allowed) return;
      const host = window as unknown as {
        SpeechRecognition?: new () => Rec;
        webkitSpeechRecognition?: new () => Rec;
      };
      const Ctor = host.SpeechRecognition || host.webkitSpeechRecognition;
      if (!Ctor) {
        onUnsupported?.();
        return;
      }
      try {
        const rec = new Ctor() as Rec & { onend?: (() => void) | null };
        rec.lang = "en-NG";
        onHearing?.(true);
        rec.onresult = (ev) => {
          const text = ev.results?.[0]?.[0]?.transcript ?? "";
          if (text) onText(text);
          onHearing?.(false);
        };
        rec.onerror = () => {
          onHearing?.(false);
          onUnsupported?.();
        };
        rec.onend = () => onHearing?.(false);
        rec.start();
      } catch {
        onHearing?.(false);
        onUnsupported?.();
      }
    },
  };
}

export function Card({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <article className="rounded-card border border-line bg-card p-4 shadow-sm">
      {title ? <h2 className="font-serif text-xl text-ink">{title}</h2> : null}
      <div className={title ? "mt-2" : ""}>{children}</div>
    </article>
  );
}

export function useOnline(): boolean {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);
  return online;
}

export function plain(text: string, simple: boolean): string {
  if (!simple) return text;
  const parts = text.split(/(?<=\.)\s+/);
  return parts.slice(0, 2).join(" ");
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label}
      {children}
    </label>
  );
}

export const inputClass =
  "min-h-11 w-full rounded-xl border border-line bg-paper px-3 py-2 text-base font-normal text-ink";
