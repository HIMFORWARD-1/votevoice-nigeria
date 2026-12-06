import assert from "node:assert/strict";
import { test } from "node:test";
import { answerFromFacts } from "./facts";

const CASES: [string, string][] = [
  ["How do I vote", "steps"],
  ["how do i vote?", "steps"],
  ["How I go vote", "steps"],
  ["What do I need to vote", "steps"],
  ["Wetin I go carry for election day", "steps"],
  ["Where is my polling unit", "unit"],
  ["Where do I vote", "unit"],
  ["I lost my PVC", "pvc-lost"],
  ["Can I vote without PVC", "pvc-vote"],
  ["I no get PVC, I fit vote?", "pvc-vote"],
  ["Can someone vote for me", "assist"],
  ["Can my husband tell me who to vote for", "women"],
  ["When will results come out", "results"],
  ["What time do polls open", "hours"],
  ["How do I check my name", "reg-where"],
  ["What documents do I need to register", "reg-bring"],
  ["How do I report vote buying", "report"],
];

for (const [question, id] of CASES) {
  test(`offline answer: ${question}`, () => {
    const a = answerFromFacts(question, "en");
    assert.equal(a.abstained, false);
    assert.deepEqual(a.factIds, [id]);
  });
}

test("offline answer: election date gives the key dates, in full", () => {
  const a = answerFromFacts("When is the election", "en");
  assert.match(a.text, /16 January 2027/);
  assert.match(a.text, /6 February 2027/);
});

test("offline answer is never cut off and never joins two facts", () => {
  const a = answerFromFacts("How do I vote", "en");
  assert.equal(a.factIds.length, 1);
  assert.match(a.text, /put it in the box/);
  assert.ok(a.text.endsWith("."));
  assert.doesNotMatch(a.text, /Lost or damaged|How counting works/);
});

test("offline answer: off-topic and political questions are not answered from a fact", () => {
  assert.equal(answerFromFacts("what is the capital of France", "en").abstained, true);
  assert.equal(answerFromFacts("Who should I vote for?", "en").political, true);
});

test("offline answer works in the other four languages", () => {
  assert.deepEqual(answerFromFacts("Kedu ka m ga-esi chọta ebe m ga-atụ vootu?", "ig").factIds, [
    "unit",
  ]);
  assert.deepEqual(answerFromFacts("Ta ya zan gano wurin zaɓena?", "ha").factIds, ["unit"]);
  assert.deepEqual(answerFromFacts("Báwo ni mo ṣe lè mọ ibùdó ìdìbò mi?", "yo").factIds, ["unit"]);
  assert.deepEqual(answerFromFacts("I fit vote if I no get PVC?", "pcm").factIds, ["pvc-vote"]);
});

test("offline answer: how to vote and lost card in Igbo, Hausa and Yoruba", () => {
  const cases: [string, "ig" | "ha" | "yo", string][] = [
    ["Kedu ka m ga-esi tụọ vootu?", "ig", "steps"],
    ["Yaya zan yi zaɓe?", "ha", "steps"],
    ["Báwo ni mo ṣe lè dìbò?", "yo", "steps"],
    ["Na rasa PVC ɗina, me zan yi?", "ha", "pvc-lost"],
    ["Ṣé ẹnìkan lè dìbò fún mi?", "yo", "assist"],
  ];
  for (const [q, lang, id] of cases) assert.deepEqual(answerFromFacts(q, lang).factIds, [id], q);
});
