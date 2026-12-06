/**
 * Polling-unit results CSV analysis. Runs fully in the browser: the file is
 * never uploaded. Flags are for human review only; they are not evidence of
 * wrongdoing and they never name a winner.
 */

export type CsvTable = { headers: string[]; rows: string[][] };

/** RFC 4180 style CSV parser (quotes, escaped quotes, CRLF). */
export function parseCsv(text: string): CsvTable {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]!;
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  const headers = (rows.shift() ?? []).map((h) => h.trim());
  return { headers, rows };
}

const ALIASES: Record<string, string[]> = {
  pu: ["pu_id", "pu_code", "polling_unit", "polling_unit_code", "pu", "pu_name", "unit"],
  state: ["state", "state_name"],
  lga: ["lga", "lga_name", "local_government"],
  ward: ["ward", "ward_name", "registration_area"],
  registered: ["registered_voters", "registered", "reg_voters", "total_registered"],
  accredited: ["accredited_voters", "accredited", "total_accredited", "bvas_accredited"],
  issued: ["ballots_issued", "issued", "ballot_papers_issued"],
  unused: ["unused_ballots", "unused", "unused_ballot_papers"],
  spoiled: ["spoiled_ballots", "spoiled", "spoilt"],
  rejected: ["rejected_votes", "rejected", "rejected_ballots"],
  valid: ["total_valid_votes", "valid_votes", "total_valid", "valid"],
};

const NON_PARTY = new Set(Object.values(ALIASES).flat().concat(["zone", "settlement", "id", "date", "notes", "turnout"]));

export type ColumnMap = {
  pu: number | null;
  state: number | null;
  lga: number | null;
  ward: number | null;
  registered: number | null;
  accredited: number | null;
  issued: number | null;
  unused: number | null;
  spoiled: number | null;
  rejected: number | null;
  valid: number | null;
  parties: number[];
};

const norm = (h: string) => h.toLowerCase().trim().replace(/[\s-]+/g, "_");

export function mapColumns(headers: string[], rows: string[][]): ColumnMap {
  const lower = headers.map(norm);
  const find = (key: string) => {
    const idx = lower.findIndex((h) => ALIASES[key]!.includes(h));
    return idx >= 0 ? idx : null;
  };
  const map: ColumnMap = {
    pu: find("pu"),
    state: find("state"),
    lga: find("lga"),
    ward: find("ward"),
    registered: find("registered"),
    accredited: find("accredited"),
    issued: find("issued"),
    unused: find("unused"),
    spoiled: find("spoiled"),
    rejected: find("rejected"),
    valid: find("valid"),
    parties: [],
  };
  const sample = rows.slice(0, 50);
  lower.forEach((h, idx) => {
    if (NON_PARTY.has(h)) return;
    const prefixed = /^(votes?_|party_|score_)/.test(h);
    const numeric = sample.length > 0 && sample.every((r) => /^\s*\d*\s*$/.test(r[idx] ?? ""));
    if (prefixed || (numeric && !/(id|code|_km|hour|year|age)/.test(h))) map.parties.push(idx);
  });
  return map;
}

export type FlagId = "accredGtReg" | "overVote" | "castMismatch" | "partySum" | "issuedSum" | "roundNumbers" | "duplicate" | "badNumber";

export const FLAG_TEXT: Record<FlagId, string> = {
  accredGtReg: "Accredited voters are more than registered voters",
  overVote: "Votes cast are more than accredited voters",
  castMismatch: "Votes cast (valid + rejected) do not equal accredited voters",
  partySum: "Party votes do not add up to total valid votes",
  issuedSum: "Ballots issued do not equal used + unused",
  roundNumbers: "Every party figure is a round hundred",
  duplicate: "Same party figures as the row above",
  badNumber: "A figure is missing or not a whole number",
};

/** Stronger flags break a rule that must always hold; "check" flags can have an innocent reason. */
export const FLAG_LEVEL: Record<FlagId, "rule" | "check"> = {
  accredGtReg: "rule",
  overVote: "rule",
  castMismatch: "check",
  partySum: "rule",
  issuedSum: "rule",
  roundNumbers: "check",
  duplicate: "check",
  badNumber: "check",
};

export type RowResult = {
  line: number;
  pu: string;
  state: string;
  lga: string;
  registered: number | null;
  accredited: number | null;
  valid: number | null;
  rejected: number | null;
  turnout: number | null;
  flags: FlagId[];
};

export type GroupRow = { key: string; units: number; registered: number; accredited: number; turnout: number; flagged: number };

export type CsvAnalysis = {
  rows: number;
  columns: ColumnMap;
  headers: string[];
  missing: string[];
  totals: { registered: number; accredited: number; valid: number; rejected: number; cast: number };
  turnout: number | null;
  turnoutBands: { key: string; count: number }[];
  flagCounts: { id: FlagId; label: string; level: "rule" | "check"; count: number }[];
  flaggedRows: RowResult[];
  byState: GroupRow[];
  results: RowResult[];
};

export const MAX_ROWS = 20_000;

function num(raw: string | undefined): number | null {
  if (raw == null) return null;
  const t = raw.replace(/[,\s]/g, "");
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return Number.isSafeInteger(n) ? n : null;
}

export function analyseCsv(text: string): CsvAnalysis {
  const table = parseCsv(text);
  const rows = table.rows.slice(0, MAX_ROWS);
  const cols = mapColumns(table.headers, rows);
  const missing: string[] = [];
  if (cols.registered == null) missing.push("registered voters");
  if (cols.accredited == null) missing.push("accredited voters");
  if (cols.parties.length === 0 && cols.valid == null) missing.push("party vote columns or total valid votes");

  const totals = { registered: 0, accredited: 0, valid: 0, rejected: 0, cast: 0 };
  const results: RowResult[] = [];
  let previous: string | null = null;

  rows.forEach((r, i) => {
    const get = (idx: number | null) => (idx == null ? null : num(r[idx]));
    const registered = get(cols.registered);
    const accredited = get(cols.accredited);
    const rejected = get(cols.rejected);
    const spoiled = get(cols.spoiled);
    const issued = get(cols.issued);
    const unused = get(cols.unused);
    const partyValues = cols.parties.map((idx) => num(r[idx]));
    const partySum = partyValues.length && partyValues.every((v) => v != null) ? (partyValues as number[]).reduce((a, b) => a + b, 0) : null;
    const validCol = get(cols.valid);
    const valid = validCol ?? partySum;
    const flags: FlagId[] = [];

    const needed = [registered, accredited, valid];
    if (needed.some((v) => v == null) || partyValues.some((v) => v == null)) flags.push("badNumber");
    if (registered != null && accredited != null && accredited > registered) flags.push("accredGtReg");
    const cast = valid != null ? valid + (rejected ?? 0) : null;
    if (cast != null && accredited != null) {
      if (cast > accredited) flags.push("overVote");
      else if (cols.rejected != null && cast !== accredited) flags.push("castMismatch");
    }
    if (validCol != null && partySum != null && validCol !== partySum) flags.push("partySum");
    if (issued != null && unused != null && valid != null) {
      const used = valid + (rejected ?? 0) + (spoiled ?? 0);
      if (issued !== used + unused) flags.push("issuedSum");
    }
    if (partyValues.length >= 2 && partyValues.every((v) => v != null && v > 0 && v % 100 === 0)) flags.push("roundNumbers");
    const signature = partyValues.length >= 2 && partyValues.every((v) => v != null) ? partyValues.join("|") : null;
    if (signature && signature === previous) flags.push("duplicate");
    previous = signature;

    if (registered != null) totals.registered += registered;
    if (accredited != null) totals.accredited += accredited;
    if (valid != null) totals.valid += valid;
    if (rejected != null) totals.rejected += rejected;
    results.push({
      line: i + 2,
      pu: cols.pu != null ? (r[cols.pu] ?? "").trim().slice(0, 40) : `Row ${i + 2}`,
      state: cols.state != null ? (r[cols.state] ?? "").trim().slice(0, 40) : "",
      lga: cols.lga != null ? (r[cols.lga] ?? "").trim().slice(0, 40) : "",
      registered,
      accredited,
      valid,
      rejected,
      turnout: registered && accredited != null ? accredited / registered : null,
      flags,
    });
  });
  totals.cast = totals.valid + totals.rejected;

  const bands = [
    { key: "Under 20%", min: 0, max: 0.2 },
    { key: "20–39%", min: 0.2, max: 0.4 },
    { key: "40–59%", min: 0.4, max: 0.6 },
    { key: "60–79%", min: 0.6, max: 0.8 },
    { key: "80–100%", min: 0.8, max: 1.0000001 },
    { key: "Over 100%", min: 1.0000001, max: Infinity },
  ];
  const turnoutBands = bands.map((band) => ({
    key: band.key,
    count: results.filter((row) => row.turnout != null && row.turnout >= band.min && row.turnout < band.max).length,
  }));

  const flagCounts = (Object.keys(FLAG_TEXT) as FlagId[])
    .map((id) => ({ id, label: FLAG_TEXT[id], level: FLAG_LEVEL[id], count: results.filter((row) => row.flags.includes(id)).length }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);

  const groups = new Map<string, GroupRow>();
  if (cols.state != null) {
    for (const row of results) {
      const key = row.state || "Not given";
      const g = groups.get(key) ?? { key, units: 0, registered: 0, accredited: 0, turnout: 0, flagged: 0 };
      g.units++;
      g.registered += row.registered ?? 0;
      g.accredited += row.accredited ?? 0;
      if (row.flags.length) g.flagged++;
      groups.set(key, g);
    }
  }
  const byState = [...groups.values()]
    .map((g) => ({ ...g, turnout: g.registered ? g.accredited / g.registered : 0 }))
    .sort((a, b) => a.key.localeCompare(b.key));

  return {
    rows: results.length,
    columns: cols,
    headers: table.headers,
    missing,
    totals,
    turnout: totals.registered ? totals.accredited / totals.registered : null,
    turnoutBands,
    flagCounts,
    flaggedRows: results.filter((row) => row.flags.length > 0),
    byState,
    results,
  };
}

/** CSV of flagged rows, to download and review. */
export function flaggedCsv(analysis: CsvAnalysis): string {
  const head = "line,polling_unit,state,lga,registered,accredited,valid,rejected,turnout_percent,flags";
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const lines = analysis.flaggedRows.map((row) =>
    [
      row.line,
      esc(row.pu),
      esc(row.state),
      esc(row.lga),
      row.registered ?? "",
      row.accredited ?? "",
      row.valid ?? "",
      row.rejected ?? "",
      row.turnout == null ? "" : (row.turnout * 100).toFixed(1),
      esc(row.flags.map((f) => FLAG_TEXT[f]).join("; ")),
    ].join(","),
  );
  return [head, ...lines].join("\n");
}
