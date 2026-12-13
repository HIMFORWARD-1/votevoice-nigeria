import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/safety")({
  head: () => ({ meta: [{ title: "How our AI stays safe | VoteVoice Nigeria" }] }),
  component: SafetyPage,
});

function SafetyPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">How our AI stays safe</h1>
      <ul className="flex list-disc flex-col gap-3 pl-5 leading-relaxed">
        <li>Answers use saved voter-education facts and confirmed INEC notices first. For other non-partisan Nigerian voting questions, Gemini gives neutral general electoral guidance and reminds you to confirm at inecnigeria.org; for non-election or partisan questions, the app says it does not know or refuses.</li>
        <li>Every fact answer shows a source line and the date the note was compiled: 23 November 2026.</li>
        <li>The language model stays strictly neutral and never endorses a party, names a winner, or invents dates, phone numbers, or vote counts. Any reply that breaks those rules is thrown away.</li>
        <li>The app refuses requests to write campaign material, to say who to vote for, or to predict a result.</li>
        <li>A rumour is not labelled false by the model alone. A close “false” note in the synthetic pack is sent to the human review queue.</li>
        <li>Every AI reply has “Report a wrong answer”. Only the category is counted, not the question text, on this device.</li>
        <li>In the full version, a trained reviewer will check this. This prototype does not send notes to a call centre.</li>
      </ul>
    </div>
  );
}
