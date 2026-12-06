import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/judges")({
  head: () => ({ meta: [{ title: "For judges | VoteVoice Nigeria" }] }),
  component: JudgesPage,
});

function JudgesPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">For judges</h1>
      <p data-read>English demo path, about two minutes. Team: HIMFORWARD SYNAPTIX LIMITED, Enugu.</p>
      <section className="rounded-card border border-line bg-card p-4 leading-relaxed">
        <h2 className="font-serif text-xl">Problem</h2>
        <p className="mt-2">First-time voters, older people, and people who read with difficulty meet election steps in dense English, while rumours move faster on WhatsApp than corrections do.</p>
        <h2 className="mt-4 font-serif text-xl">Solution</h2>
        <p className="mt-2">VoteVoice Nigeria explains the steps in five languages, checks a pasted rumour against a synthetic claim index plus saved public notes, and never takes a side.</p>
      </section>
      <section className="rounded-card border border-line bg-card p-4">
        <h2 className="font-serif text-xl">Two-minute path</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Home: open Check a rumour. Try “stay at home”. See that “false” is not stamped automatically.</li>
          <li>Open the review queue and confirm or set the note aside.</li>
          <li>Ask VoteVoice: “What do I bring on election day?” Then a nonsense question, and watch it refuse to guess.</li>
          <li>Switch to Pidgin. Use the large Listen button. Switch to Igbo, Hausa or Yoruba: the Listen button is replaced by a grey label that says Voice coming soon.</li>
          <li>Practise voting: card, finger, face if the finger fails, then a made-up ballot. Nothing is saved.</li>
          <li>Community poster: listen to each panel, share it, or print it.</li>
          <li>Insights: filters, a rising-rumour note, CSV. Incidents: submit a note with no name.</li>
          <li>Security, How our AI stays safe, and this page.</li>
        </ol>
      </section>
      <section className="rounded-card border border-line bg-card p-4 leading-relaxed">
        <h2 className="font-serif text-xl">Five focus areas</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>Trustworthy information — <Link className="font-semibold text-green" to="/ask">Ask</Link> and <Link className="font-semibold text-green" to="/rumour">Check a rumour</Link>, with sources. Fake picture tips sit on the rumour page.</li>
          <li>Data analysis — <Link className="font-semibold text-green" to="/insights">Insights</Link>. Counts only. Synthetic demo data.</li>
          <li>Inclusion — five languages, large Listen buttons in English and Pidgin, large text, contrast, <Link className="font-semibold text-green" to="/practice">practice voting</Link>, the <Link className="font-semibold text-green" to="/poster">community poster</Link>, and <Link className="font-semibold text-green" to="/inclusion">extra support</Link>.</li>
          <li>Cybersecurity — <Link className="font-semibold text-green" to="/security">Security and privacy</Link>. Offline facts, link warning, no login.</li>
          <li>Observation — <Link className="font-semibold text-green" to="/incidents">Report an incident</Link>. Each row says it is unverified.</li>
        </ul>
      </section>
      <p className="text-sm">Documents in the project: README, ARCHITECTURE, MODEL_CARD, SAFETY_AND_LIMITATIONS, DATASHEET, PROBLEM_STATEMENT, METHODOLOGY, EVALUATION_REPORT.</p>
    </div>
  );
}
