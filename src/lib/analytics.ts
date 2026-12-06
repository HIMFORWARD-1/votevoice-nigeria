import { demoDay, topicOf, type Claim } from "@/lib/match";
import type { AccessRow, FaqRow, IncidentRow, UnitRow } from "@/lib/datasets";

export type Filters = {
  from: string;
  to: string;
  state: string;
  lga: string;
  language: string;
  topic: string;
};

export type LocalIncident = {
  id: string;
  category: string;
  state: string;
  lga: string;
  pu: string;
  time: string;
  at: string;
};

const MIN = 5;

export type CountRow = { key: string; count: number };

function keep(rows: CountRow[]): { shown: CountRow[]; hidden: number } {
  const shown = rows.filter((row) => row.count >= MIN);
  const hidden = rows.filter((row) => row.count < MIN).reduce((sum, row) => sum + row.count, 0);
  return { shown: shown.sort((a, b) => b.count - a.count), hidden };
}

function inRange(day: string, filters: Filters): boolean {
  if (filters.from && day < filters.from) return false;
  if (filters.to && day > filters.to) return false;
  return true;
}

function claimState(text: string, states: string[]): string {
  const lower = text.toLowerCase();
  return states.find((state) => lower.includes(state.toLowerCase())) ?? "";
}

export type InsightModel = {
  questionsPerDay: { date: string; count: number }[];
  topics: CountRow[];
  topicsHidden: number;
  byState: CountRow[];
  statesHidden: number;
  languages: CountRow[];
  languagesHidden: number;
  incidents: CountRow[];
  incidentsHidden: number;
  incidentsByState: CountRow[];
  outcomes: CountRow[];
  rising: { topic: string; recent: number; prior: number; growth: number }[];
  hotspots: { place: string; count: number }[];
  gaps: CountRow[];
  barriers: CountRow[];
  barriersHidden: number;
  accessGapUnits: CountRow[];
  claimCount: number;
  incidentCount: number;
};

export function buildInsights(
  claims: Claim[],
  incidents: IncidentRow[],
  faq: FaqRow[],
  units: UnitRow[],
  access: AccessRow[],
  localIncidents: LocalIncident[],
  filters: Filters,
): InsightModel {
  const states = [...new Set(incidents.map((row) => row.state))].sort();
  const filteredClaims = claims.filter((claim) => {
    const day = demoDay(claim.claim_id);
    if (!inRange(day, filters)) return false;
    if (filters.language && claim.language !== filters.language) return false;
    const topic = topicOf(claim.text);
    if (filters.topic && topic !== filters.topic) return false;
    const state = claimState(claim.text, states);
    if (filters.state && state !== filters.state) return false;
    if (filters.lga && !claim.text.toLowerCase().includes(filters.lga.toLowerCase())) return false;
    return true;
  });

  const dayMap = new Map<string, number>();
  for (const claim of filteredClaims) {
    const day = demoDay(claim.claim_id);
    dayMap.set(day, (dayMap.get(day) ?? 0) + 1);
  }
  const questionsPerDay = [...dayMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({ date, count }));

  const topicRows = countBy(filteredClaims.map((claim) => topicOf(claim.text)));
  const stateRows = countBy(
    filteredClaims.map((claim) => claimState(claim.text, states)).filter(Boolean),
  );
  const langRows = countBy(filteredClaims.map((claim) => claim.language || "unknown"));
  const outcomeRows = countBy(
    filteredClaims.map((claim) => {
      if (claim.label === "true") return "matches";
      if (claim.label === "false") return "does not match";
      if (claim.label === "misleading") return "misleading";
      return "not sure";
    }),
  );

  const filteredIncidents = incidents.filter((row) => {
    const day = row.timestamp.slice(0, 10);
    if (!inRange(day, filters)) return false;
    if (filters.state && row.state !== filters.state) return false;
    if (filters.lga && row.lga !== filters.lga) return false;
    return true;
  });
  const local = localIncidents.filter((row) => {
    if (filters.state && row.state !== filters.state) return false;
    if (filters.lga && row.lga !== filters.lga) return false;
    return true;
  });
  const incidentRows = countBy([
    ...filteredIncidents.map((row) => labelIncident(row.category)),
    ...local.map((row) => labelIncident(row.category)),
  ]);

  const rising = risingTopics(filteredClaims);
  const placeCounts = countBy([
    ...filteredIncidents.map((row) => `${row.state} · ${row.lga}`),
    ...local.map((row) => `${row.state} · ${row.lga}`),
    ...filteredClaims.map((claim) => claimState(claim.text, states)).filter(Boolean),
  ]);
  const hotspots = keep(placeCounts).shown.slice(0, 5).map((row) => ({ place: row.key, count: row.count }));

  const gapSource = faq
    .filter((row) => !row.answer_en.trim())
    .filter((row) => !filters.topic || row.topic === filters.topic)
    .map((row) => row.topic);
  const gaps = keep(countBy(gapSource)).shown;

  const barrierRows = access.filter((row) => !filters.state || row.state === filters.state);
  const barriers = countBy(barrierRows.map((row) => row.main_barrier));

  const unitRows = units.filter((row) => {
    if (filters.state && row.state !== filters.state) return false;
    if (filters.lga && row.lga !== filters.lga) return false;
    return row.accessible_venue === "False";
  });
  const accessGapUnits = countBy(unitRows.map((row) => row.state));

  const topics = keep(topicRows);
  const byState = keep(stateRows);
  const languages = keep(langRows);
  const incidentsOut = keep(incidentRows);
  const starterStates = keep(countBy(filteredIncidents.map((row) => row.state).filter(Boolean)));
  const mergedStates = new Map(starterStates.shown.map((row) => [row.key, row.count]));
  for (const row of countBy(local.map((item) => item.state).filter(Boolean))) {
    mergedStates.set(row.key, (mergedStates.get(row.key) ?? 0) + row.count);
  }
  const incidentsByState = [...mergedStates.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count);
  const barrierOut = keep(barriers);
  const unitOut = keep(accessGapUnits);

  return {
    questionsPerDay,
    topics: topics.shown,
    topicsHidden: topics.hidden,
    byState: byState.shown.slice(0, 10),
    statesHidden: byState.hidden,
    languages: languages.shown,
    languagesHidden: languages.hidden,
    incidents: incidentsOut.shown,
    incidentsHidden: incidentsOut.hidden,
    incidentsByState,
    outcomes: outcomeRows.sort((a, b) => b.count - a.count),
    rising,
    hotspots,
    gaps,
    barriers: barrierOut.shown,
    barriersHidden: barrierOut.hidden,
    accessGapUnits: unitOut.shown.slice(0, 8),
    claimCount: filteredClaims.length,
    incidentCount: filteredIncidents.length + local.length,
  };
}

function countBy(values: string[]): CountRow[] {
  const map = new Map<string, number>();
  for (const value of values) map.set(value, (map.get(value) ?? 0) + 1);
  return [...map.entries()].map(([key, count]) => ({ key, count }));
}

function labelIncident(category: string): string {
  const map: Record<string, string> = {
    logistics_delay: "late materials",
    equipment_failure: "device problem",
    intimidation: "intimidation",
    accessibility_barrier: "access barrier",
    queue_management: "long queue",
    information_gap: "missing information",
    positive_practice: "something went well",
    late_materials: "late materials",
    bvas_not_working: "device problem",
    vote_buying: "vote buying",
    violence: "violence",
    other: "other",
  };
  return map[category] ?? category.replaceAll("_", " ");
}

function risingTopics(claims: Claim[]): InsightModel["rising"] {
  const recentStart = "2030-01-13";
  const priorStart = "2030-01-10";
  const priorEnd = "2030-01-12";
  const recent = new Map<string, number>();
  const prior = new Map<string, number>();
  for (const claim of claims) {
    const day = demoDay(claim.claim_id);
    const topic = topicOf(claim.text);
    if (day >= recentStart) recent.set(topic, (recent.get(topic) ?? 0) + 1);
    else if (day >= priorStart && day <= priorEnd) prior.set(topic, (prior.get(topic) ?? 0) + 1);
  }
  const alerts: InsightModel["rising"] = [];
  for (const [topic, now] of recent) {
    const before = prior.get(topic) ?? 0;
    if (now < MIN || before < MIN) continue;
    const growth = (now - before) / before;
    if (growth > 0.5) alerts.push({ topic, recent: now, prior: before, growth: Math.round(growth * 100) });
  }
  return alerts.sort((a, b) => b.growth - a.growth);
}

export function insightNumbers(model: InsightModel): string {
  return JSON.stringify(
    {
      claims_in_filter: model.claimCount,
      incidents_in_filter: model.incidentCount,
      top_topics: model.topics.slice(0, 5),
      rising: model.rising,
      hotspots: model.hotspots.slice(0, 3),
      gaps: model.gaps.slice(0, 5),
      outcomes: model.outcomes,
      note: "Counts only. Synthetic demo data. Groups under 5 hidden.",
    },
    null,
    2,
  );
}
