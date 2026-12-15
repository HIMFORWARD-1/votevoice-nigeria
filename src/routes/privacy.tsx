import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy notice | VoteVoice Nigeria" }] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">Privacy notice</h1>
      <p data-read>This notice is written for the Nigeria Data Protection Act 2023. It is a prototype notice, not a filing.</p>
      <article className="rounded-card border border-line bg-card p-4 leading-relaxed">
        <p>What we collect: nothing that names you. There is no login. We never ask for your name, phone number, VIN, PVC number or NIN, and long numbers you type are removed.</p>
        <p className="mt-3">
          Kept in the shared database: anonymous records only. For an incident: the category, state, LGA and hour. For a result sheet
          check: the figures and which checks passed, never party names or the photo. For a rumour check: the topic and the label, never the message. For a
          question: the topic and language, never the words. Small state groups are merged so no one can be singled out.
        </p>
        <p className="mt-3">
          Kept on this device only: reading options, ticked steps, incident descriptions and photos, and a copy of your own anonymous records (also used if the shared database cannot be reached). Photos are
          read on the phone and are never uploaded.
        </p>
        <p className="mt-3">
          Sent for processing: the words of a question, a forwarded message or a sheet&apos;s figures go to Google Gemini on the server to write the answer.
          They are not saved by VoteVoice Nigeria. Do not type personal details.
        </p>
        <p className="mt-3">Why: to answer you, and so anonymous counts can show which rumours spread, which questions have no answer yet and where problems are reported.</p>
        <p className="mt-3">How long: database rows are deleted after 90 days. Notes on this device stay until you clear them or the browser data.</p>
        <p className="mt-3">Rights: under the Nigeria Data Protection Act 2023 you can ask what is held. Contact contact@himforward.com.</p>
        <p className="mt-3">We do not sell data. We do not build a voter profile. We do not track your exact location.</p>
      </article>
    </div>
  );
}
