/**
 * Anonymous records shared by the browser, the server and the database.
 * No names, phone numbers, VINs, PVC numbers, NINs or exact locations:
 * only categories, figures and state/LGA level places.
 */

export const STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
  "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi",
  "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
] as const;

export const INCIDENT_TYPES = [
  "late_materials",
  "bvas_not_working",
  "vote_buying",
  "violence",
  "intimidation",
  "missing_materials",
  "accessibility_barrier",
  "other",
] as const;

export const INCIDENT_LABELS: Record<(typeof INCIDENT_TYPES)[number], string> = {
  late_materials: "Late materials",
  bvas_not_working: "BVAS not working",
  vote_buying: "Vote buying",
  violence: "Violence",
  intimidation: "Intimidation",
  missing_materials: "Missing materials",
  accessibility_barrier: "Accessibility barrier",
  other: "Other",
};

export const RUMOUR_TOPICS = ["results", "pvc_register", "voting_day", "technology", "safety", "logistics", "other"] as const;
export const RUMOUR_VERDICTS = ["true", "misleading", "not_sure", "results_claim"] as const;
export const SHEET_FLAGS = ["parties", "issued", "usedCap", "accredCap", "words", "corrections", "signatures"] as const;
export const LANGUAGES = ["en", "pcm", "ig", "ha", "yo"] as const;

export type IncidentRecord = {
  kind: "incident";
  category: (typeof INCIDENT_TYPES)[number];
  state: string;
  lga: string;
  /** Hour of day 0–23 when it happened, if given. */
  hour: number | null;
  has_photo: boolean;
  is_sample: boolean;
};

export type SheetRecord = {
  kind: "sheet";
  registered: number | null;
  accredited: number | null;
  issued: number | null;
  unused: number | null;
  spoiled: number | null;
  rejected: number | null;
  valid: number | null;
  party_count: number;
  party_total: number | null;
  checks_passed: number;
  checks_flagged: number;
  flags: string[];
  photo_details: "bvas" | "other_device" | "none_found" | "not_provided";
  is_sample: boolean;
};

export type RumourRecord = {
  kind: "rumour";
  topic: (typeof RUMOUR_TOPICS)[number];
  verdict: (typeof RUMOUR_VERDICTS)[number];
  language: string;
  unofficial_link: boolean;
};

export type EventRecord = {
  kind: "event";
  event: "ask" | "ask_gap" | "share" | "csv_analysis";
  language: string;
  topic: string;
};

export type AnyRecord = IncidentRecord | SheetRecord | RumourRecord | EventRecord;

export type StoredRecord = AnyRecord & { at: string };

const clampInt = (value: unknown, max = 10_000_000): number | null => {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0 || n > max) return null;
  return Math.round(n);
};

const cleanPlace = (value: unknown): string =>
  String(value ?? "")
    .replace(/[^\p{L}\p{N} .,'/-]/gu, "")
    .replace(/\d{6,}/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);

/** Validate and strip anything that is not allowed before it is stored. */
export function sanitizeRecord(input: unknown): AnyRecord | null {
  const row = (input ?? {}) as Record<string, unknown>;
  if (row.kind === "incident") {
    const category = INCIDENT_TYPES.includes(row.category as never) ? (row.category as IncidentRecord["category"]) : null;
    const state = STATES.includes(row.state as never) ? String(row.state) : null;
    if (!category || !state) return null;
    const hour = clampInt(row.hour, 23);
    return {
      kind: "incident",
      category,
      state,
      lga: cleanPlace(row.lga),
      hour,
      has_photo: Boolean(row.has_photo),
      is_sample: Boolean(row.is_sample),
    };
  }
  if (row.kind === "sheet") {
    const flags = Array.isArray(row.flags) ? row.flags.filter((flag) => SHEET_FLAGS.includes(flag as never)).map(String) : [];
    const photo = ["bvas", "other_device", "none_found", "not_provided"].includes(String(row.photo_details))
      ? (row.photo_details as SheetRecord["photo_details"])
      : "not_provided";
    return {
      kind: "sheet",
      registered: clampInt(row.registered),
      accredited: clampInt(row.accredited),
      issued: clampInt(row.issued),
      unused: clampInt(row.unused),
      spoiled: clampInt(row.spoiled),
      rejected: clampInt(row.rejected),
      valid: clampInt(row.valid),
      party_count: clampInt(row.party_count, 100) ?? 0,
      party_total: clampInt(row.party_total),
      checks_passed: clampInt(row.checks_passed, 100) ?? 0,
      checks_flagged: clampInt(row.checks_flagged, 100) ?? 0,
      flags: [...new Set(flags)],
      photo_details: photo,
      is_sample: Boolean(row.is_sample),
    };
  }
  if (row.kind === "rumour") {
    const topic = RUMOUR_TOPICS.includes(row.topic as never) ? (row.topic as RumourRecord["topic"]) : "other";
    const verdict = RUMOUR_VERDICTS.includes(row.verdict as never) ? (row.verdict as RumourRecord["verdict"]) : "not_sure";
    const language = LANGUAGES.includes(row.language as never) ? String(row.language) : "en";
    return { kind: "rumour", topic, verdict, language, unofficial_link: Boolean(row.unofficial_link) };
  }
  if (row.kind === "event") {
    const event = ["ask", "ask_gap", "share", "csv_analysis"].includes(String(row.event)) ? (row.event as EventRecord["event"]) : null;
    if (!event) return null;
    const language = LANGUAGES.includes(row.language as never) ? String(row.language) : "en";
    return { kind: "event", event, language, topic: cleanPlace(row.topic).slice(0, 30) || "other" };
  }
  return null;
}

/** Guess a rumour topic from its words. Only the topic is stored, never the text. */
export function rumourTopic(text: string): RumourRecord["topic"] {
  const t = text.toLowerCase();
  if (/result|won|winner|declar|collat|irev|ec8a|score|lead(ing)?\b|tally|count/.test(t)) return "results";
  if (/pvc|register|registration|voter card|vin|cvr/.test(t)) return "pvc_register";
  if (/bvas|app|portal|online|link|website|server|hack|phone/.test(t)) return "technology";
  if (/postpon|cancel|stay at home|date|shift|moved|curfew|polling unit|queue/.test(t)) return "voting_day";
  if (/violence|attack|gun|thug|danger|kill|police|army|soldier/.test(t)) return "safety";
  if (/material|ballot|box|late|arriv|transport/.test(t)) return "logistics";
  return "other";
}

export type CountRow = { key: string; count: number };

export type LiveStats = {
  source: "database" | "device";
  since: string | null;
  totals: { incidents: number; sheets: number; rumours: number; questions: number; gaps: number };
  incidentsByType: CountRow[];
  incidentsByState: CountRow[];
  rumourTopics: CountRow[];
  rumourVerdicts: CountRow[];
  sheetOutcomes: CountRow[];
  sheetFlags: CountRow[];
  languages: CountRow[];
};

/** Groups smaller than this are merged so no one can be singled out. */
export const SMALL_GROUP = 5;

function countBy<T>(rows: T[], key: (row: T) => string): CountRow[] {
  const map = new Map<string, number>();
  for (const row of rows) map.set(key(row), (map.get(key(row)) ?? 0) + 1);
  return [...map.entries()].map(([k, count]) => ({ key: k, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

export function mergeSmallGroups(rows: CountRow[], label = "Other states (under 5 each)"): CountRow[] {
  const big = rows.filter((row) => row.count >= SMALL_GROUP);
  const small = rows.filter((row) => row.count < SMALL_GROUP).reduce((sum, row) => sum + row.count, 0);
  return small > 0 ? [...big, { key: label, count: small }] : big;
}

/** Same aggregation as the database function votevoice_insights(), for records kept on this device. */
export function aggregate(records: StoredRecord[], source: LiveStats["source"] = "device"): LiveStats {
  const incidents = records.filter((r): r is IncidentRecord & { at: string } => r.kind === "incident" && !r.is_sample);
  const sheets = records.filter((r): r is SheetRecord & { at: string } => r.kind === "sheet" && !r.is_sample);
  const rumours = records.filter((r): r is RumourRecord & { at: string } => r.kind === "rumour");
  const events = records.filter((r): r is EventRecord & { at: string } => r.kind === "event");
  const asks = events.filter((e) => e.event === "ask" || e.event === "ask_gap");
  const langs = [...rumours.map((r) => r.language), ...asks.map((e) => e.language)];
  const since = records.length ? records.map((r) => r.at).sort()[0] ?? null : null;
  return {
    source,
    since,
    totals: {
      incidents: incidents.length,
      sheets: sheets.length,
      rumours: rumours.length,
      questions: asks.length,
      gaps: asks.filter((e) => e.event === "ask_gap").length,
    },
    incidentsByType: countBy(incidents, (r) => INCIDENT_LABELS[r.category] ?? r.category),
    incidentsByState: mergeSmallGroups(countBy(incidents, (r) => r.state)),
    rumourTopics: countBy(rumours, (r) => r.topic.replace("_", " / ")),
    rumourVerdicts: countBy(rumours, (r) => r.verdict.replace("_", " ")),
    sheetOutcomes: countBy(sheets, (r) => (r.checks_flagged === 0 ? "All checks pass" : "Needs review")),
    sheetFlags: countBy(
      sheets.flatMap((s) => s.flags.map((flag) => ({ flag }))),
      (r) => FLAG_LABELS[r.flag] ?? r.flag,
    ),
    languages: countBy(langs.map((l) => ({ l })), (r) => LANGUAGE_LABELS[r.l] ?? r.l),
  };
}

export const FLAG_LABELS: Record<string, string> = {
  parties: "Party votes ≠ total valid",
  issued: "Issued ≠ used + unused",
  usedCap: "Used > accredited",
  accredCap: "Accredited > registered",
  words: "Figures ≠ words",
  corrections: "Corrections marked",
  signatures: "Signatures missing",
};

export const LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  pcm: "Pidgin",
  ig: "Igbo",
  ha: "Hausa",
  yo: "Yoruba",
};
