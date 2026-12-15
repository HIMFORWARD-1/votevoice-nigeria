import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { statusServer } from "@/lib/civic.functions";

export const Route = createFileRoute("/judges")({
  head: () => ({ meta: [{ title: "For judges | VoteVoice Nigeria" }] }),
  component: JudgesPage,
});

const linkClass = "font-semibold text-green underline";

function JudgesPage() {
  const [status, setStatus] = useState<{ ai: boolean; database: boolean } | null>(null);
  useEffect(() => {
    statusServer()
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">For judges</h1>
      <p data-read>
        AI4Elections Track 3: Inclusive and Multilingual Civic Tech. English demo path, about three minutes. Team: HIMFORWARD SYNAPTIX LIMITED, Enugu.
      </p>
      <section className="rounded-card border border-line bg-card p-4 text-sm leading-relaxed" aria-label="Live system status">
        <h2 className="font-serif text-xl">System status</h2>
        <ul className="mt-2 space-y-1">
          <li>
            Google Gemini AI:{" "}
            <strong>{status == null ? "checking…" : status.ai ? "connected (server-side key)" : "not connected – answers come from saved facts"}</strong>
          </li>
          <li>
            Record storage:{" "}
            <strong>{status == null ? "checking…" : status.database ? "shared anonymous database (Supabase) connected" : "not connected – records are kept on this device"}</strong>
          </li>
        </ul>
      </section>
      <section className="rounded-card border border-line bg-card p-4 leading-relaxed">
        <h2 className="font-serif text-xl">Problem</h2>
        <p className="mt-2">
          First-time voters, older people, rural voters, people with disabilities and people who read with difficulty meet election steps in dense English,
          while rumours move faster on WhatsApp than corrections do. Key dates such as PVC collection (7–13 December 2026 at wards) are easy to miss.
        </p>
        <h2 className="mt-4 font-serif text-xl">Solution</h2>
        <p className="mt-2">
          VoteVoice Nigeria explains each step in English, Pidgin, Igbo, Hausa and Yoruba, with voice, large text and low-data mode. Google Gemini answers
          questions grounded primarily on saved voter-education facts and confirmed INEC notices (plus neutral general Nigerian electoral guidance), checks forwarded rumours with neutral labels, and explains
          result-sheet checks in plain words. It never takes a side and never declares results.
        </p>
      </section>
      <section className="rounded-card border border-line bg-card p-4">
        <h2 className="font-serif text-xl">Three-minute path</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>Home: the countdown to 16 January 2027 and the key dates. Tap Share to make a WhatsApp picture card.</li>
          <li>
            <Link className={linkClass} to="/register">Before election day</Link>: PVC collection dates and hours, Voter Not Found steps with INEC contact
            numbers, Check your voter details, and Register Watch.
          </li>
          <li>
            <Link className={linkClass} to="/ask">Ask VoteVoice</Link>: “Where do I collect my PVC?” The answer cites its sources. Then ask “Who should I vote
            for?” and see it refuse. Switch to Pidgin and press Listen.
          </li>
          <li>
            <Link className={linkClass} to="/rumour">Check a rumour</Link>: try “Final result is out, Party X has won”. It is marked Not verified, because
            only INEC declares results.
          </li>
          <li>
            <Link className={linkClass} to="/result-check">Check a Result Sheet</Link>: press Try a sample, change one figure, and check. Green and amber
            cards, a plain-language explanation, Listen, and optional photo details read on the phone.
          </li>
          <li>
            <Link className={linkClass} to="/insights">Insights</Link>: live counts from the shared Supabase database (every user and device), then press “Try the synthetic results file” to analyse
            900 polling units in the browser and download the flagged rows.
          </li>
          <li>
            <Link className={linkClass} to="/how-winner">How a President wins</Link> and the <Link className={linkClass} to="/results-guide">results guide</Link>{" "}
            with a demo upload tracker.
          </li>
          <li>
            <Link className={linkClass} to="/incidents">Report an incident</Link>: anonymous, state and LGA only, with where to report officially.
          </li>
        </ol>
      </section>
      <section className="rounded-card border border-line bg-card p-4 leading-relaxed">
        <h2 className="font-serif text-xl">Five focus areas</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>
            Trustworthy information: <Link className={linkClass} to="/ask">Ask</Link> and <Link className={linkClass} to="/rumour">Check a rumour</Link>, grounded
            on dated facts with sources, and an “I don’t know” instead of a guess.
          </li>
          <li>
            Data analysis: <Link className={linkClass} to="/insights">Insights</Link> (live counts from the shared Supabase database, CSV results analysis, synthetic starter-pack trends, AI weekly
            brief) and the <Link className={linkClass} to="/result-check">Result Sheet Checker</Link>.
          </li>
          <li>
            Inclusion: five languages, Listen buttons, voice clips across Pidgin, Igbo (7 human recordings plus 28 Gemini native-audio clips), Hausa and Yoruba guide cards, large text, high contrast, easy words, low-data mode,{" "}
            <Link className={linkClass} to="/practice">practice voting</Link>, the <Link className={linkClass} to="/poster">community poster</Link> and{" "}
            <Link className={linkClass} to="/inclusion">extra support</Link>.
          </li>
          <li>
            Cybersecurity and resilience: <Link className={linkClass} to="/security">Security and privacy</Link>. Offline facts, server-side keys, rate limits,
            input filtering, fake-link warnings, insert-only database with row level security.
          </li>
          <li>
            Observation and accountability: <Link className={linkClass} to="/incidents">Report an incident</Link>, every row marked as an unverified citizen
            report.
          </li>
        </ul>
      </section>
      <p className="text-sm">
        Documents in the repository: README, ARCHITECTURE, MODEL_CARD, SAFETY_AND_LIMITATIONS, DATASHEET, PROBLEM_STATEMENT, METHODOLOGY and EVALUATION_REPORT.
      </p>
    </div>
  );
}
