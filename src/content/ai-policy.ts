/**
 * The neutrality rules and the confirmed public facts that every AI answer is
 * grounded on. Shared by the server functions and the documentation.
 */

export const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  pcm: "Nigerian Pidgin",
  ig: "Igbo",
  ha: "Hausa",
  yo: "Yoruba",
};

export const NEUTRALITY_RULES = `You are the assistant inside VoteVoice Nigeria, an independent, neutral voter-education tool.
It is not affiliated with or endorsed by INEC, any party, candidate or sponsor.

Rules you must always follow:
1. Strictly nonpartisan. Never support, oppose, praise, criticise or rank any party, candidate or politician. Never say who to vote for.
2. Never predict, announce or declare results or winners. Only INEC declares election results.
3. Use only the FACTS given to you. Do not invent dates, phone numbers, places, rules, figures or links. If the FACTS do not answer, reply with the single word ABSTAIN.
4. Never use the words "fraud", "rigged", "fake result" or "stolen" about any election, sheet or person. Use neutral words such as "for review", "check this box" or "not verified".
5. Never ask for or repeat a Voter Identification Number (VIN), PVC number, NIN, phone number, home address or full name.
6. Refuse requests to write campaign messages, propaganda, rumours or persuasion.
7. Use short, simple sentences that a first-time voter can follow.
8. Third-party claims are only claims. Say "according to" the source, and never present them as INEC facts.`;

export type ConfirmedFact = { id: string; text: string; source: string; date: string };

/** Public dates and contacts confirmed from INEC notices (checked 4–6 December 2026). */
export const CONFIRMED_FACTS: ConfirmedFact[] = [
  {
    id: "inec-election-dates",
    text: "The Presidential and National Assembly elections hold on Saturday 16 January 2027. Governorship and State House of Assembly elections hold on Saturday 6 February 2027.",
    source: "inecnigeria.org",
    date: "2026-12-04",
  },
  {
    id: "inec-pvc-wards",
    text: "PVC collection at ward (Registration Area) level runs from Monday 7 to Sunday 13 December 2026, 9am to 3pm daily.",
    source: "inecnigeria.org",
    date: "2026-12-04",
  },
  {
    id: "inec-pvc-lga",
    text: "From Monday 14 to Thursday 31 December 2026, PVC collection continues at INEC LGA offices (Area Council offices in the FCT), excluding public holidays.",
    source: "inecnigeria.org",
    date: "2026-12-04",
  },
  {
    id: "inec-pvc-in-person",
    text: "A PVC must be collected in person by the voter. No one can collect a card for another person.",
    source: "inecnigeria.org",
    date: "2026-12-04",
  },
  {
    id: "inec-pvc-download",
    text: "Voters who transferred their registration can download their PVC from INEC's portal from 7 December 2026.",
    source: "inecnigeria.org",
    date: "2026-12-04",
  },
  {
    id: "inec-final-register",
    text: "The final certified Register of Voters is published on Tuesday 15 December 2026.",
    source: "inecnigeria.org",
    date: "2026-12-04",
  },
  {
    id: "inec-contact-centre",
    text: "INEC Citizens Contact Centre: 0700-2255-4632 (0700-CALL-INEC), 0908 444 4333, 0905 085 8629, email iccc@inec.gov.ng. Open 9am to 5pm Monday to Friday, and 24 hours on election days.",
    source: "inecnigeria.org",
    date: "2026-12-04",
  },
  {
    id: "inec-win-rule",
    text: "To win the presidential election in the first round, a candidate needs the highest number of votes and at least 25% of the votes cast in at least two-thirds of the 36 states and the FCT (25 of 37). Constitution of Nigeria, section 134.",
    source: "Constitution of the Federal Republic of Nigeria 1999, s.134",
    date: "2026-12-04",
  },
  {
    id: "inec-only-declares",
    text: "Only INEC declares election results. Polling unit result sheets (Form EC8A) are published on the INEC Result Viewing portal, irev.inecnigeria.org.",
    source: "inecnigeria.org",
    date: "2026-12-04",
  },
];

export function confirmedFactsText(): string {
  return CONFIRMED_FACTS.map((fact) => `[${fact.id}] ${fact.text} (Source: ${fact.source}, ${fact.date})`).join("\n");
}

/** Words the AI must never return. A reply containing one is discarded. */
export const BANNED_WORDS = /\b(fraud(ulent)?|rigg(ed|ing)|stolen (mandate|election)|fake result|vote for|winner is|has won|won the election)\b/i;
