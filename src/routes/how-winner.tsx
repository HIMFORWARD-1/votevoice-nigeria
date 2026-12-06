import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Listen } from "@/components/blocks";
import {
  CANDIDATE_LINK,
  DEMO_NUMBERS,
  HOW_RULE,
  HOW_TITLE,
  OF_37,
  RESET_DEMO,
  RULE_NOT_MET,
  SAME_STATE,
  SPREAD_REASON,
  STATES_WORD,
  TIE_REASON,
  VOTES_WORD,
  WIN_REASON,
  WINS_ROUND,
  fill,
  partyName,
} from "@/content/election-2027";
import { say } from "@/content/lang";
import { useA11y } from "@/lib/prefs";
import { firstRound, setShare, type Shares } from "@/lib/winner-rule";

const START_VOTES: Shares = [46, 33, 21];
const START_STATES: Shares = [28, 14, 6];
const LETTERS = ["A", "B", "C"] as const;

export const Route = createFileRoute("/how-winner")({
  head: () => ({ meta: [{ title: "How a President wins | VoteVoice Nigeria" }] }),
  component: HowWinnerPage,
});

function HowWinnerPage() {
  const [prefs] = useA11y();
  const lang = prefs.lang;
  const [votes, setVotes] = useState<Shares>(START_VOTES);
  const [states, setStates] = useState<Shares>(START_STATES);
  const call = firstRound(votes, states);
  const title = say(HOW_TITLE, lang);
  const rule = say(HOW_RULE, lang);
  const verdict = say(call.kind === "win" ? WINS_ROUND : RULE_NOT_MET, lang);
  const who = call.kind === "tie" ? "" : partyName(lang, LETTERS[call.leader]);
  const reason =
    call.kind === "tie"
      ? say(TIE_REASON, lang)
      : fill(call.kind === "win" ? WIN_REASON : SPREAD_REASON, lang, { party: who, n: call.states });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">{title}</h1>
      <p className="leading-relaxed" data-read>
        {rule}
      </p>
      <Listen text={`${title}. ${rule}`} lang={lang} />
      <p className="rounded-card border border-amber bg-amber-bg px-4 py-3 text-base font-bold leading-snug text-amber" role="status">
        {say(DEMO_NUMBERS, lang)}
      </p>
      <div className="card-grid">
        {LETTERS.map((letter, index) => {
          const slot = index as 0 | 1 | 2;
          const name = partyName(lang, letter);
          return (
            <article key={letter} className="rounded-card border border-line bg-card p-4">
              <h2 className="font-serif text-2xl">{name}</h2>
              <label className="mt-3 flex flex-col gap-1 font-semibold">
                {say(VOTES_WORD, lang)}
                <input
                  className="h-11 w-full accent-green"
                  type="range"
                  min={0}
                  max={100}
                  value={votes[slot]}
                  aria-valuetext={`${votes[slot]}%`}
                  onChange={(event) => setVotes((current) => setShare(current, slot, Number(event.target.value)))}
                />
                <span className="text-lg tabular-nums">{votes[slot]}%</span>
              </label>
              <label className="mt-3 flex flex-col gap-1 font-semibold">
                {say(STATES_WORD, lang)}
                <input
                  className="h-11 w-full accent-green"
                  type="range"
                  min={0}
                  max={37}
                  value={states[slot]}
                  aria-valuetext={`${states[slot]} ${say(OF_37, lang)}`}
                  onChange={(event) =>
                    setStates((current) => {
                      const next = [...current] as Shares;
                      next[slot] = Number(event.target.value);
                      return next;
                    })
                  }
                />
                <span className="text-lg tabular-nums">
                  {states[slot]} {say(OF_37, lang)}
                </span>
              </label>
            </article>
          );
        })}
      </div>
      <p className="text-sm leading-relaxed">{say(SAME_STATE, lang)}</p>
      <article
        className={`rounded-card border p-4 ${call.kind === "win" ? "border-green bg-sage" : "border-amber bg-amber-bg"}`}
        aria-live="off"
      >
        <h2 className={`font-serif text-3xl ${call.kind === "win" ? "text-green" : "text-amber"}`}>{verdict}</h2>
        {who ? <p className="mt-1 text-xl font-black">{who}</p> : null}
        <p className="mt-2 leading-relaxed">{reason}</p>
      </article>
      <button
        type="button"
        className="min-h-11 self-start rounded-full border border-line px-4 font-semibold"
        onClick={() => {
          setVotes(START_VOTES);
          setStates(START_STATES);
        }}
      >
        {say(RESET_DEMO, lang)}
      </button>
      <p className="font-semibold leading-relaxed">
        <a className="text-green underline" href="https://www.inecnigeria.org" target="_blank" rel="noopener noreferrer">
          {say(CANDIDATE_LINK, lang)}
        </a>
      </p>
    </div>
  );
}
