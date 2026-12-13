import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/security")({
  head: () => ({ meta: [{ title: "Security and privacy | VoteVoice Nigeria" }] }),
  component: SecurityPage,
});

const POINTS = [
  ["Offline", "Guides, facts, the claim index and the charts are inside the app. If the network drops, a banner says: Offline – showing saved facts. The phone can still open the steps."],
  ["Low data", "Turn on Low data at the top. Pictures hide. Nothing on these pages is a video file."],
  ["Limits", "The ask, rumour and brief paths reject scripts, very long text, and too many calls in a minute. Ask mode also rejects links. Rumour mode keeps the text so it can warn about them."],
  ["Fake links", "Only inecnigeria.org is treated as the public election website. Any other link is called out as a common fake-card or fake-registration trick. Do not open it and do not pay."],
  ["No account", "There is no login. The words of questions and forwarded messages are not stored, only their topic. Phone numbers are not asked for and are stripped if someone types a long number. Incident descriptions and photos stay on this device."],
  ["Secrets", "The Google Gemini key lives only in the server environment. The browser never receives it, and it is not in the source code."],
  ["Database", "The shared database accepts new anonymous rows only. Row level security blocks reading, editing or deleting raw rows from the app. Charts read merged counts through one function, and rows are deleted after 90 days."],
  ["AI guard rails", "Gemini answers primarily from saved facts and confirmed INEC notices with source citations, gives neutral general Nigerian electoral guidance when needed with an INEC verification reminder, and refuses partisan or non-election questions. Any reply with banned words is thrown away."],
  ["Headers", "The deployed app sends a content security policy, nosniff, a referrer policy, and HTTPS-only headers. The policy still allows the preview shell to load."],
];

function SecurityPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">Security and privacy</h1>
      <p data-read>Plain words for what this prototype does to stay small, anonymous and hard to misuse.</p>
      <div className="card-grid">
      {POINTS.map(([title, body]) => (
        <article key={title} className="rounded-card border border-line bg-card p-4">
          <h2 className="font-serif text-xl">{title}</h2>
          <p className="mt-2 leading-relaxed">{body}</p>
        </article>
      ))}
      </div>
    </div>
  );
}
