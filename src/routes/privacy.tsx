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
        <p>What we collect: nothing that names you. The server does not keep your question, your phone number, or your photo. On this device only, the app can keep reading options, ticked steps, anonymous report categories, and incident notes you choose to save.</p>
        <p className="mt-3">Why: to show you the next screen, and so a demo dashboard can explain how anonymous counts might help voter education.</p>
        <p className="mt-3">How long: notes on this device stay until you clear the browser data. A deployed counter, if one is added later, should be deleted within 90 days.</p>
        <p className="mt-3">Rights: you can ask what a future service holds. For this prototype, contact contact@himforward.com.</p>
        <p className="mt-3">We do not sell data. We do not build a voter profile. We do not track your location.</p>
      </article>
    </div>
  );
}
