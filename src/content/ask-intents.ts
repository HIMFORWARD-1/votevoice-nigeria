/**
 * Keyword and synonym rules for the offline fallback of Ask. They run only when the AI is not available.
 * The first matching rule wins and returns ONE saved fact id (or "dates" for the key-dates answer).
 * Text is folded first: lower case, no accents, no punctuation (see fold in match.ts).
 */
import { fold } from "@/lib/match";

type Rule = { to: string; test: RegExp };

const R = (to: string, source: string): Rule => ({ to, test: new RegExp(source) });

const PVC = "(pvc|permanent voter|voters? card|voting card|card)";

const RULES: Rule[] = [
  // Igbo, Hausa and Yoruba keywords (text is folded: no tone marks or dots, and Hausa hooked letters become spaces)
  R(
    "pvc-lost",
    `\\b(rasa|bace|lalace|furu efu|furu|mebie|sonu|baje)\\b.*\\b${PVC}\\b|\\b${PVC}\\b.*\\b(rasa|bace|lalace|furu|mebie|sonu|baje)\\b`,
  ),
  R(
    "pvc-vote",
    `\\b(enweghi m|adighi m|ba ni da|babu|ko si|mi o ni|n ko ni)\\b.*\\b${PVC}\\b|\\b${PVC}\\b.*\\b(adighi|babu|ko si)\\b`,
  ),
  R(
    "assist",
    "\\b(onye ozo|ndi ozo|wani|wasu|enikan|elomiran|enikeni)\\b.*\\b(vootu|tuo vootu|za e|jefa|dibo)\\b.*\\b(maka m|madadina|a madadin|fun mi|dipo mi)\\b|\\b(maka m|madadina|fun mi)\\b",
  ),
  R("results", "\\b(nsonaazu|sakamako|esi idibo|esi dibo|abajade)\\b"),
  R(
    "steps",
    "\\bkedu\\b.*\\b(esi|ga esi)\\b.*\\b(tuo|ituo)\\b|\\b(yaya|ta ya)\\b.*\\b(zan|za)\\b.*\\b(yi|jefa)\\b.*\\b(za e|kuri)\\b|\\bbawo\\b.*\\b(dibo)\\b",
  ),
  R("dates", "\\b(mgbe ole|yaushe|igba wo|ojo wo)\\b.*\\b(ntuliaka|za e|dibo|vootu)\\b"),
  // Lost, damaged or missing card
  R(
    "pvc-lost",
    `\\b(lost|lose|loss|damag\\w*|misplac\\w*|stolen|burnt|torn|missing|spoil\\w*)\\b.*\\b${PVC}\\b|\\b${PVC}\\b.*\\b(lost|damag\\w*|stolen|missing|burnt|torn|spoil\\w*)\\b`,
  ),
  // Voting without a card
  R(
    "pvc-vote",
    `\\b(without|dont have|do not have|not have|no get|never collected|not collected|have not collected|havent collected|no pvc)\\b.*\\b${PVC}\\b|\\b${PVC}\\b.*\\b(without|not collected)\\b|\\bvote without\\b`,
  ),
  // Registration
  R(
    "reg-bring",
    "\\b(register|registration|registering)\\b.*\\b(need|needs|document\\w*|bring|require\\w*|carry|papers?)\\b|\\b(document\\w*|papers?|requirements?)\\b.*\\b(register|registration)\\b",
  ),
  R(
    "reg-who",
    "\\b(who (can|may|fit)|eligible|eligibility|old enough|minimum age|age to|can i register|am i allowed to register)\\b.*\\b(register|registration|vote)\\b|\\bcan i register\\b|\\bwho can register\\b",
  ),
  R(
    "reg-where",
    "\\b(where|how)\\b.*\\b(register|registration|registering)\\b|\\b(check|find|verify|confirm|see|search)\\b.*\\b(my name|name|registration status|register|registered)\\b|\\bam i registered\\b|\\bnew voter\\b",
  ),
  // Collecting the card
  R(
    "pvc-collect",
    `\\b(collect\\w*|pick ?up|get|receive|where)\\b.*\\b${PVC}\\b|\\b${PVC}\\b.*\\b(collect\\w*|pick ?up|ready|where)\\b`,
  ),
  // Women, force, report
  R("women", "\\b(husband|wife|spouse|woman|women|girl|lady|mother|female)\\b"),
  R(
    "report",
    "\\b(report\\w*|complain\\w*|violence|violent|intimidat\\w*|thug\\w*|vote buying|buying votes?|vote selling|where (do|can|to) i tell)\\b",
  ),
  R(
    "force",
    "\\b(forc\\w*|pressur\\w*|threat\\w*|sell\\w*|bribe\\w*|compel\\w*|offer\\w* (me )?(money|gift)|gift)\\b",
  ),
  // Someone voting or marking for the voter
  R(
    "assist",
    "\\b(someone|somebody|anyone|another person|other person|friend|brother|sister|child|son|daughter|proxy|assistant|helper)\\b.*\\b(vote|thumb|mark|sign)\\b.*\\b(for me|on my behalf|me)\\b|\\bvote (for|on behalf of) me\\b|\\bon my behalf\\b|\\b(blind|cannot see|cant see|can not see|disab\\w*|wheelchair|illiterate|cannot read|cant read|elderly|older|old people|pregnant|assist\\w*)\\b",
  ),
  // Fake pictures and videos, fake links, rumours
  R(
    "media",
    "\\b(fake|edited|deepfake|ai generated|manipulated)\\b.*\\b(video|picture|photo|image|audio)\\b",
  ),
  R("phish", "\\b(link|pay|payment|fee|bank|account number|send money|buy)\\b"),
  R(
    "fake",
    "\\b(fake|rumou?r|viral|forward\\w*|true or false|is it true|whatsapp message|fact check\\w*)\\b",
  ),
  // Secrecy
  R("secret", "\\b(secret|photo|picture|selfie|camera|private|show my ballot|take a photo)\\b"),
  // Device problems
  R(
    "bvas",
    "\\b(bvas|device|machine|accredit\\w*|fingerprint|finger print|network)\\b.*\\b(slow|not working|fail\\w*|broken|stuck|down|problem|issue|error)\\b|\\b(slow|not working|fail\\w*|broken|stuck|problem)\\b.*\\b(bvas|device|machine|accredit\\w*)\\b",
  ),
  // Opening and closing time
  R(
    "hours",
    "\\b(what time|which time|opening|closing|open and close|opens?|closes?|closing time|queue.*clos\\w*|hours)\\b",
  ),
  R("weather", "\\b(rain\\w*|hot|heat|sun|weather|flood\\w*)\\b"),
  R("observers", "\\b(observ\\w*|monitor\\w*|watch\\w*|party agents?|agents?)\\b"),
  R(
    "transfer",
    "\\b(transfer\\w*|moved|move|relocat\\w*|new (address|state|area)|outside my state|different state|another state|travell?ing|away from home)\\b",
  ),
  // How to vote, what to bring on the day
  R(
    "steps",
    "\\bhow\\b.*\\b(do|can|should|to|will)\\b.*\\b(vote|voting|cast)\\b|\\bhow (to )?vote\\b|\\bhow (does )?voting (work|go|happen)\\b|\\bsteps?\\b|\\b(process|procedure)\\b.*\\b(vot\\w*|election)\\b|\\bwhat (do|should|must) i (do|bring|carry|take)\\b|\\bwhat (do|must|should) i need\\b|\\b(bring|carry|take)\\b.*\\b(election day|polling|vote|voting)\\b|\\bwhat to (bring|do|carry)\\b|\\bwhat happens (at|on) (the )?(polling|election)\\b|\\bwetin i (go )?(do|carry|bring)\\b|\\bhow i go vote\\b|\\bhow (i )?(fit|go) vote\\b",
  ),
  // Where to vote
  R(
    "unit",
    "\\b(polling unit|polling station|voting place|voting centre|voting center|my unit|where (do|can|to|will|should) i vote|where (is|na) (my|the) (polling|voting)|where i go vote|find (my )?(polling|unit|place))\\b",
  ),
  // Counting and results (never a result itself)
  R("results", "\\b(result\\w*|count\\w*|announc\\w*|declar\\w*|collat\\w*|winner)\\b"),
  // Dates
  R(
    "dates",
    "\\b(when|what date|which date|date|dates|deadline|countdown|which day|what day)\\b|\\belection day\\b",
  ),
];

/** One saved fact id, "dates", or null when no rule matches. */
export function pickIntent(question: string): string | null {
  const q = fold(question);
  for (const rule of RULES) if (rule.test.test(q)) return rule.to;
  return null;
}
