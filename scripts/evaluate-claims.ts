import { readFileSync, writeFileSync } from "node:fs";
import { decide, scorePair, tokens, type Claim, type ClaimLabel } from "../src/lib/match.ts";

const raw = readFileSync(new URL("../data/synthetic/misinformation_claims_synthetic.jsonl", import.meta.url), "utf8");
const claims: Claim[] = raw
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line) as Claim);

function hash(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const test = claims.filter((claim) => hash(claim.claim_id) % 5 === 0);
const train = claims.filter((claim) => hash(claim.claim_id) % 5 !== 0);

function typo(text: string): string {
  const parts = text.split(" ");
  let flips = 0;
  return parts
    .map((word) => {
      if (flips >= 2 || word.length < 6) return word;
      flips += 1;
      const chars = [...word];
      const i = 1;
      const swap = chars[i];
      chars[i] = chars[i + 1] ?? chars[i];
      chars[i + 1] = swap ?? chars[i + 1];
      return chars.join("");
    })
    .join(" ");
}

function paraphrase(text: string): string {
  return text
    .replaceAll("according to the observer group", "observers said this")
    .replaceAll("has been cancelled", "has been called off")
    .replaceAll("stay at home", "remain in your house")
    .replaceAll("I heard", "somebody told me")
    .replaceAll("this proves", "this shows")
    .replaceAll(" the ", " ");
}

type Slice = {
  n: number;
  abstain: number;
  predicted: number;
  correct: number;
  byLabel: Record<string, { tp: number; fp: number; fn: number }>;
};

function empty(): Slice {
  return { n: 0, abstain: 0, predicted: 0, correct: 0, byLabel: {} };
}

function bump(slice: Slice, truth: ClaimLabel, predicted: ClaimLabel | "abstain") {
  slice.n += 1;
  for (const label of [truth, predicted === "abstain" ? truth : predicted]) {
    slice.byLabel[label] ??= { tp: 0, fp: 0, fn: 0 };
  }
  if (predicted === "abstain") {
    slice.abstain += 1;
    slice.byLabel[truth]!.fn += 1;
    return;
  }
  slice.predicted += 1;
  if (predicted === truth) {
    slice.correct += 1;
    slice.byLabel[truth]!.tp += 1;
  } else {
    slice.byLabel[predicted]!.fp += 1;
    slice.byLabel[truth]!.fn += 1;
  }
}

function f1(row: { tp: number; fp: number; fn: number }) {
  const p = row.tp + row.fp === 0 ? 0 : row.tp / (row.tp + row.fp);
  const r = row.tp + row.fn === 0 ? 0 : row.tp / (row.tp + row.fn);
  const f = p + r === 0 ? 0 : (2 * p * r) / (p + r);
  return { p, r, f };
}

function evaluate(name: string, mutate: (text: string) => string) {
  const slices = new Map<string, Slice>();
  const failures: string[] = [];
  let policyCapture = 0;
  let falseTotal = 0;
  for (const claim of test) {
    const query = mutate(claim.text);
    const decision = decide(query, train);
    const lang = claim.language || "other";
    const slice = slices.get(lang) ?? empty();
    const predicted = decision.score < 0.42 || !decision.datasetLabel ? "abstain" : decision.datasetLabel;
    bump(slice, claim.label, predicted);
    slices.set(lang, slice);
    if (claim.label === "false") {
      falseTotal += 1;
      if (decision.needsReview && decision.datasetLabel === "false") policyCapture += 1;
    }
    if (failures.length < 8 && predicted !== claim.label) {
      failures.push(`- ${claim.claim_id} (${lang}/${claim.label}) predicted ${predicted} score ${decision.score}: ${query.slice(0, 110)}`);
    }
  }
  return { name, slices, failures, policyCapture, falseTotal };
}

function baselineAbstain(query: string, index: Claim[]): ClaimLabel | "abstain" {
  const qt = new Set(tokens(query));
  let best = 0;
  let label: ClaimLabel | null = null;
  for (const claim of index) {
    const ct = new Set(tokens(claim.text));
    let inter = 0;
    for (const token of qt) if (ct.has(token)) inter += 1;
    const union = qt.size + ct.size - inter;
    const score = union ? inter / union : 0;
    if (score > best) {
      best = score;
      label = claim.label;
    }
  }
  return best < 0.45 || !label ? "abstain" : label;
}

const runs = [evaluate("exact", (text) => text), evaluate("typo", typo), evaluate("paraphrase", paraphrase)];

let baseCorrect = 0;
let baseN = 0;
for (const claim of test) {
  baseN += 1;
  if (baselineAbstain(claim.text, train) === claim.label) baseCorrect += 1;
}

function pct(n: number) {
  return `${(n * 100).toFixed(1)}%`;
}

let md = `# Evaluation Report: VoteVoice Nigeria

1. **Objective and success criteria.** Track 1 claim matching: given a new message, find the nearest synthetic claim, abstain when the match is weak, and never auto-publish a "false" label. Success means higher exact-match accuracy than token-overlap baseline, abstention on weak matches, and stable scores under light typos.

2. **Test data.** \`data/synthetic/misinformation_claims_synthetic.jsonl\` (300 fictional claims). Split by FNV-1a of claim_id, hold out when \`hash % 5 === 0\` (20%). The held-out text is not in the index. Seed is the hash, not a shuffle. No results file is used.

3. **Baselines.** Token Jaccard only, abstain below 0.45. Exact-text accuracy of that baseline on the hold-out: ${pct(baseCorrect / baseN)} (${baseCorrect}/${baseN}).

4. **Results.** The matcher score is fuzzy token recall + character trigrams + token Jaccard. A prediction is the dataset label of the nearest claim when score ≥ 0.42, otherwise abstain. This table is the matcher before the product policy that hides "false".

`;

for (const run of runs) {
  md += `### ${run.name}\n\n| Slice | n | Abstain | Accuracy on predicted | Notes |\n|---|---|---|---|---|\n`;
  for (const [lang, slice] of run.slices) {
    const acc = slice.predicted ? slice.correct / slice.predicted : 0;
    md += `| ${lang} | ${slice.n} | ${pct(slice.abstain / slice.n)} | ${pct(acc)} | predicted ${slice.predicted} |\n`;
    md += `\n| Label | Precision | Recall | F1 |\n|---|---|---|---|\n`;
    for (const [label, row] of Object.entries(slice.byLabel)) {
      const scores = f1(row);
      md += `| ${label} | ${pct(scores.p)} | ${pct(scores.r)} | ${pct(scores.f)} |\n`;
    }
    md += "\n";
  }
  md += `Deployed policy captured ${run.policyCapture}/${run.falseTotal} hold-out false claims into human review (nearest label false and needs review).\n\n`;
}

const exact = runs[0]!;
md += `5. **Human-in-the-loop.** The product abstains (shows "Not sure – send to human reviewer") whenever the nearest label is false, unverifiable, or the score is low. Reviewers see harm rank first. On the exact hold-out, ${exact.policyCapture} of ${exact.falseTotal} false claims were queued rather than auto-labelled.

6. **Robustness.** Adjacent-character typos and a small paraphrase/code-switch list are in the tables above. Messages under the score floor abstain instead of guessing.

7. **Usability.** Not a consented user study. The interface targets large type, contrast, 44px targets, and five languages. WCAG was not independently audited.

8. **Failure cases**

${runs.flatMap((run) => run.failures.map((line) => `${run.name}: ${line}`)).slice(0, 12).join("\n")}

9. **Reproducibility.** \`npm run evaluate\` (Node 22, \`--experimental-strip-types\`). No API key. Runtime is under a few seconds.

10. **Conclusion.** The index can retrieve near-duplicate synthetic claims and degrade to abstention. It is not a fact-check of real speech, and it must not be used to sanction a person. Next step would be a reviewed, licensed corpus and a measured human agreement study.

Pairwise score self-check (identical strings should rank first): ${scorePair(test[0]?.text ?? "", test[0]?.text ?? "").toFixed(3)}
`;

writeFileSync(new URL("../docs/EVALUATION_REPORT.md", import.meta.url), md);
console.log(md.split("\n").slice(0, 40).join("\n"));
console.log("--- wrote docs/EVALUATION_REPORT.md");
