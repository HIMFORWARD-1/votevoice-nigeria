import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { t } from "@/content/ui";
import { useA11y } from "@/lib/prefs";

const FRAMES = [
  { src: "/art/step-register.jpg", title: "Register", body: "Register only at an announced centre. It is free. Take a document that shows who you are." },
  { src: "/art/step-pvc.jpg", title: "Collect your card", body: "Collect the card yourself. Never buy one. A photo of it is not the card." },
  { src: "/art/step-unit.jpg", title: "Find your unit", body: "Your unit is printed on your card. You vote there, not at a shorter queue." },
  { src: "/art/step-bvas.jpg", title: "Accreditation", body: "An official checks your fingerprint or your face on the BVAS device." },
  { src: "/art/step-ballot.jpg", title: "Secret ballot", body: "Mark the ballot alone, fold it, and put it in the box. Do not photograph it." },
  { src: "/art/step-count.jpg", title: "Counting", body: "Counting happens in the open at the unit. You may stay and watch." },
  { src: "/art/step-results.jpg", title: "A sheet at the unit", body: "A sheet is posted at the unit. A chat message does not announce a winner." },
];

export const Route = createFileRoute("/story")({
  head: () => ({ meta: [{ title: "How voting works | VoteVoice Nigeria" }] }),
  component: StoryPage,
});

function StoryPage() {
  const [prefs] = useA11y();
  const [index, setIndex] = useState(0);
  const frame = FRAMES[index]!;
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">How voting works</h1>
      <p data-read>Seven short steps. Synthetic pictures. Not a ruling.</p>
      <article className="overflow-hidden rounded-card border border-line bg-card">
        <img src={frame.src} alt="" className="art aspect-square w-full object-cover" />
        <div className="p-4">
          <p className="text-sm font-semibold text-muted">
            {index + 1} / {FRAMES.length}
          </p>
          <h2 className="font-serif text-2xl">{frame.title}</h2>
          <p className="mt-2 leading-relaxed">{frame.body}</p>
        </div>
      </article>
      <div className="flex gap-2">
        <button type="button" className="min-h-11 flex-1 rounded-full border border-line bg-card font-semibold" onClick={() => setIndex((n) => (n + FRAMES.length - 1) % FRAMES.length)} aria-label="Previous step">
          Back
        </button>
        <button type="button" className="min-h-11 flex-1 rounded-full bg-green font-semibold text-on-green" onClick={() => setIndex((n) => (n + 1) % FRAMES.length)} aria-label="Next step">
          Next
        </button>
      </div>
      <button
        type="button"
        className="min-h-11 rounded-full border border-line font-semibold"
        onClick={() => {
          const share = { title: "How voting works", text: "VoteVoice Nigeria — seven steps. Education only.", url: window.location.href };
          if (navigator.share) void navigator.share(share);
          else void navigator.clipboard.writeText(window.location.href);
        }}
      >
        {t(prefs.lang, "share")}
      </button>
    </div>
  );
}
