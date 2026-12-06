import { useState } from "react";
import { Share2 } from "lucide-react";
import {
  SHARE_FAIL,
  SHARE_MAKING,
  SHARE_OPENED,
  SHARE_PHONE,
  SHARE_SAVED,
  SHARE_WORD,
} from "@/content/election-2027";
import { say, type Lang } from "@/content/lang";
import { shareImage } from "@/lib/share-card";

export function ShareButton({
  lang,
  filename,
  caption,
  draw,
}: {
  lang: Lang;
  filename: string;
  caption: string | (() => string);
  draw: () => Promise<HTMLCanvasElement>;
}) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function onShare() {
    setBusy(true);
    setNote(say(SHARE_MAKING, lang));
    try {
      const canvas = await draw();
      const text = typeof caption === "function" ? caption() : caption;
      const result = await shareImage(canvas, text, filename);
      setNote(say(result === "shared" ? SHARE_OPENED : result === "saved" ? SHARE_SAVED : SHARE_PHONE, lang));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") setNote("");
      else setNote(say(SHARE_FAIL, lang));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-sun px-4 text-lg font-black text-on-sun disabled:opacity-70"
        disabled={busy}
        onClick={() => void onShare()}
      >
        <Share2 aria-hidden="true" className="size-5" />
        {say(SHARE_WORD, lang)}
      </button>
      {note ? (
        <p className="text-sm font-semibold leading-snug" role="status">
          {note}
        </p>
      ) : null}
    </div>
  );
}
