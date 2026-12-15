import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/credits")({
  head: () => ({ meta: [{ title: "Credits | VoteVoice Nigeria" }] }),
  component: CreditsPage,
});

const ROWS = [
  ["App", "VoteVoice Nigeria, written for this prototype by HIMForward Synaptix Limited.", "Project work"],
  ["Interface", "React, TanStack Start, Tailwind CSS.", "MIT"],
  ["Charts", "Recharts.", "MIT"],
  ["Icons", "No third-party icon font. The tab mark is an original SVG ballot.", "Original"],
  ["Pictures", "Original illustrations made for this prototype. No electoral emblem.", "Original, prototype use"],
  ["Type", "Figtree and Fraunces, served by Google Fonts.", "SIL Open Font License"],
  ["Facts", "Short voter-education notes compiled for this demo from widely published public guidance. Not a copy of an institutional site.", "Original summary"],
  ["Storage & optional database", "Supabase (Postgres with row level security) keeps the shared anonymous records, so counts show for everyone. If it cannot be reached, records are kept on the device instead.", "Apache 2.0 / PostgreSQL"],
  ["Voice models", "Google Gemini native-audio TTS (Igbo female voice), Meta MMS-TTS Yoruba and Nigerian Pidgin (CC BY-NC 4.0), Murya multi-speaker Hausa by adab-tech (CC BY-NC-SA 4.0), Meta MMS speech recognition for checking.", "Provider terms / non-commercial licences"],
  ["Starter data", "AI4Elections synthetic pack: claims, FAQ, incidents, polling units, accessibility survey.", "Hackathon starter, fictional"],
  ["Language model", "Google Gemini (fast Flash models first for live answers, with fallback models) when GEMINI_API_KEY is set on the server. Without a key, answers come from saved facts. The key is never in the browser or this source tree.", "Provider terms"],
  ["Speech", "English Listen uses the phone voice. All 22 Pidgin guide cards have generated Pidgin clips (male voice, Meta MMS-TTS); other Pidgin text without a clip uses the phone voice. Seven Igbo clips and eight Hausa clips are human recordings; the other 28 Igbo clips (female voice) are generated with Google Gemini native-audio TTS (35 Igbo clips in total). Yoruba clips (male voice) are generated with Meta MMS-TTS, and the other Hausa clips (female voice) with the Murya Hausa voice model, then checked with speech recognition. Cards without a clip show Voice coming soon.", "Phone speech & generated audio"],
];

function CreditsPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">Credits and licences</h1>
      <ul className="flex flex-col gap-3">
        {ROWS.map(([name, detail, licence]) => (
          <li key={name} className="rounded-card border border-line bg-card p-4">
            <p className="font-semibold">{name}</p>
            <p className="mt-1 leading-relaxed">{detail}</p>
            <p className="mt-1 text-sm text-muted">{licence}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
