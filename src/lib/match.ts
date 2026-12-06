/** Shared claim matching. Safe on the server and in the browser. No network. */

export type Lang = "en" | "pcm" | "ig" | "ha" | "yo";

export type ClaimLabel = "true" | "false" | "misleading" | "unverifiable";

export type Claim = {
  claim_id: string;
  text: string;
  label: ClaimLabel;
  language: string;
  channel: string;
  synthetic_media_attached: boolean;
  spread_score: number;
  note?: string;
};

export type PublicVerdict = "true" | "misleading" | "not_sure";

export type MatchDecision = {
  verdict: PublicVerdict;
  /** 0–1, how close the text is to the nearest synthetic claim. */
  confidence: number;
  score: number;
  claim: Claim | null;
  /** Dataset label of the nearest claim. Never treat this as a ruling by itself. */
  datasetLabel: ClaimLabel | null;
  needsReview: boolean;
  harm: number;
  /** Why a person must look before anyone says "false". */
  reviewReason: "low_confidence" | "false_label" | "unverifiable" | "none";
};

const STOP = new Set(
  "a an the of to and or for in on at is are was were be been being it this that with from by as if we you they i my our their not no do does did have has had but so than then there".split(
    " ",
  ),
);

/** Light Pidgin / code-switch map so a mixed message can still meet an English claim. */
const SWAP: Record<string, string> = {
  dey: "is",
  wetin: "what",
  fit: "can",
  don: "has",
  na: "is",
  go: "will",
  sabi: "know",
  pesin: "person",
  pipo: "people",
  people: "people",
  dem: "they",
  una: "you",
  abeg: "please",
  no: "not",
  deybe: "is",
};

export function fold(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/www\.\S+/gi, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalize(raw: string): string {
  return fold(raw)
    .split(" ")
    .map((w) => SWAP[w] ?? w)
    .filter((w) => w && w !== "please")
    .join(" ");
}

export function tokens(raw: string): string[] {
  return normalize(raw)
    .split(" ")
    .filter((w) => w.length > 1 && !STOP.has(w));
}

function trigrams(raw: string): Set<string> {
  const t = `  ${normalize(raw)}  `;
  const g = new Set<string>();
  for (let i = 0; i < t.length - 2; i++) g.add(t.slice(i, i + 3));
  return g;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  const [small, big] = a.size < b.size ? [a, b] : [b, a];
  for (const x of small) if (big.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

function lev(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = new Uint16Array(n + 1);
  for (let j = 0; j <= n; j++) dp[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j]!;
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + cost);
      prev = tmp;
    }
  }
  return dp[n]!;
}

/** Share of query tokens that fuzzy-match some claim token. Typos survive. */
export function fuzzyRecall(queryTokens: string[], claimTokens: string[]): number {
  if (!queryTokens.length || !claimTokens.length) return 0;
  let sum = 0;
  for (const q of queryTokens) {
    let best = 0;
    for (const c of claimTokens) {
      if (q === c) {
        best = 1;
        break;
      }
      if (q.length >= 4 && c.length >= 4 && (c.includes(q) || q.includes(c))) {
        best = Math.max(best, 0.92);
        continue;
      }
      if (Math.abs(q.length - c.length) > 2) continue;
      const sim = 1 - lev(q, c) / Math.max(q.length, c.length);
      if (sim > best) best = sim;
    }
    sum += best >= 0.74 ? best : 0;
  }
  return sum / queryTokens.length;
}

export function scorePair(query: string, claimText: string): number {
  const qt = tokens(query);
  const ct = tokens(claimText);
  const jac = jaccard(new Set(qt), new Set(ct));
  const tri = jaccard(trigrams(query), trigrams(claimText));
  const rec = fuzzyRecall(qt, ct);
  return 0.5 * rec + 0.3 * tri + 0.2 * jac;
}

/** Question against a long fact. Recall matters more than overlap. */
export function scoreQuestion(question: string, blob: string): number {
  const qt = tokens(question);
  if (!qt.length) return 0;
  const rec = fuzzyRecall(qt, tokens(blob));
  const tri = jaccard(trigrams(question), trigrams(blob));
  return 0.78 * rec + 0.22 * tri;
}

export function harmOf(text: string, spread = 0): number {
  const t = fold(text);
  let level = 1;
  if (
    /stay at home|remain in your house|cancelled|canceled|called off|moved to next|do not vote|dont vote|don't vote/.test(
      t,
    )
  ) {
    level = 5;
  } else if (/violen|thug|gun|attack|kill|intimidat|threat/.test(t)) {
    level = 5;
  } else if (/rigg|fake result|already won|winner is/.test(t)) {
    level = 4;
  } else if (/pvc|otp|bank|fee|pay |nin\b|password|link/.test(t)) {
    level = 4;
  } else if (/bvas|machine|voting app|device/.test(t)) {
    level = 3;
  } else if (/material|late|arrived|queue/.test(t)) {
    level = 2;
  }
  return Math.round(level * (1 + Math.min(spread, 100) / 100) * 10) / 10;
}

const ABSTAIN_BELOW = 0.42;

export function decide(query: string, claims: Claim[]): MatchDecision {
  let best: Claim | null = null;
  let bestScore = 0;
  let second = 0;
  for (const claim of claims) {
    const s = scorePair(query, claim.text);
    if (s > bestScore) {
      second = bestScore;
      bestScore = s;
      best = claim;
    } else if (s > second) {
      second = s;
    }
  }
  const margin = bestScore - second;
  let confidence = 0;
  if (best) {
    confidence = Math.max(0, Math.min(1, (bestScore - 0.28) / 0.45));
    if (margin < 0.04) confidence *= 0.75;
    confidence = Math.round(confidence * 100) / 100;
  }
  const harm = harmOf(query, best?.spread_score ?? 0);
  if (!best || bestScore < ABSTAIN_BELOW) {
    return {
      verdict: "not_sure",
      confidence,
      score: Math.round(bestScore * 1000) / 1000,
      claim: bestScore >= 0.28 ? best : null,
      datasetLabel: bestScore >= 0.28 ? best?.label ?? null : null,
      needsReview: true,
      harm,
      reviewReason: "low_confidence",
    };
  }
  if (best.label === "false") {
    return {
      verdict: "not_sure",
      confidence,
      score: Math.round(bestScore * 1000) / 1000,
      claim: best,
      datasetLabel: "false",
      needsReview: true,
      harm,
      reviewReason: "false_label",
    };
  }
  if (best.label === "unverifiable") {
    return {
      verdict: "not_sure",
      confidence,
      score: Math.round(bestScore * 1000) / 1000,
      claim: best,
      datasetLabel: "unverifiable",
      needsReview: true,
      harm,
      reviewReason: "unverifiable",
    };
  }
  return {
    verdict: best.label === "misleading" ? "misleading" : "true",
    confidence,
    score: Math.round(bestScore * 1000) / 1000,
    claim: best,
    datasetLabel: best.label,
    needsReview: confidence < 0.55,
    harm,
    reviewReason: confidence < 0.55 ? "low_confidence" : "none",
  };
}

export function topicOf(text: string): string {
  const t = fold(text);
  if (/stay at home|cancelled|canceled|called off|moved to next|do not vote/.test(t)) {
    return "disruption";
  }
  if (/result|collation|winner|declared/.test(t)) return "results";
  if (/rigg|turnout|fraud|manipulat/.test(t)) return "integrity";
  if (/pvc|register|voter card|nin\b/.test(t)) return "register";
  if (/bvas|voting app|machine|device|scanner/.test(t)) return "technology";
  if (/material|arrived|late|ballot paper|logistics/.test(t)) return "logistics";
  if (/violen|intimidat|thug|buy vote|vote buy|money/.test(t)) return "safety";
  return "other";
}

/** Deterministic demo-week date. The starter claims file has no dates. */
export function demoDay(id: string): string {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const offset = (h >>> 0) % 14;
  const day = 2 + offset;
  return `2030-01-${String(day).padStart(2, "0")}`;
}
