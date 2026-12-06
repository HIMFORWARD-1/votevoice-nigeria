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
  ["Starter data", "AI4Elections synthetic pack: claims, FAQ, incidents, polling units, accessibility survey.", "Hackathon starter, fictional"],
  ["Language model", "Google Gemini when GEMINI_API_KEY is set on the server. Otherwise the host server model. The key is never in the browser or this source tree.", "Provider terms"],
  ["Speech", "English and Pidgin Listen uses the phone. Igbo, Hausa and Yoruba show the label Voice coming soon. Recordings for those languages stay in the project and are not played from the Listen button.", "Phone speech"],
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
