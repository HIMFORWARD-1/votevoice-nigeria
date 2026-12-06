import claimsRaw from "../../data/synthetic/misinformation_claims_synthetic.jsonl?raw";
import faqRaw from "../../data/synthetic/voter_info_faq_multilingual.csv?raw";
import incidentsRaw from "../../data/synthetic/incident_reports_synthetic.csv?raw";
import unitsRaw from "../../data/synthetic/polling_units_synthetic.csv?raw";
import accessRaw from "../../data/synthetic/accessibility_barriers_survey_synthetic.csv?raw";
import type { Claim, ClaimLabel } from "@/lib/match";

export type FaqRow = {
  faq_id: string;
  topic: string;
  en: string;
  pcm_draft: string;
  ha: string;
  yo: string;
  ig: string;
  answer_en: string;
};

export type IncidentRow = {
  incident_id: string;
  timestamp: string;
  state: string;
  lga: string;
  pu_id: string;
  category: string;
  description: string;
  severity_0_4: string;
  reporter_type: string;
  verified: string;
  has_photo_evidence: string;
};

export type UnitRow = {
  pu_id: string;
  zone: string;
  state: string;
  lga: string;
  ward: string;
  settlement: string;
  accessible_venue: string;
  has_grid_power: string;
  network_coverage: string;
  distance_to_lga_hq_km: string;
};

export type AccessRow = {
  resp_id: string;
  state: string;
  settlement: string;
  age_band: string;
  gender: string;
  disability_type: string;
  preferred_language: string;
  main_barrier: string;
  confidence_finding_info_1_5: string;
};

function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      if (row.some((part) => part.length > 0)) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  const [head, ...rest] = rows;
  if (!head) return [];
  return rest.map((parts) => Object.fromEntries(head.map((key, index) => [key, parts[index] ?? ""])));
}

export type PackData = {
  claims: Claim[];
  faq: FaqRow[];
  incidents: IncidentRow[];
  units: UnitRow[];
  access: AccessRow[];
};

let cache: PackData | null = null;

export function loadPack(): PackData {
  if (cache) return cache;
  const claims = claimsRaw
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const row = JSON.parse(line) as Claim;
      const label = row.label as ClaimLabel;
      return { ...row, label, spread_score: Number(row.spread_score) || 0 };
    });
  cache = {
    claims,
    faq: parseCsv(faqRaw) as FaqRow[],
    incidents: parseCsv(incidentsRaw) as IncidentRow[],
    units: parseCsv(unitsRaw).map((row) => ({
      pu_id: row.pu_id ?? "",
      zone: row.zone ?? "",
      state: row.state ?? "",
      lga: row.lga ?? "",
      ward: row.ward ?? "",
      settlement: row.settlement ?? "",
      accessible_venue: row.accessible_venue ?? "",
      has_grid_power: row.has_grid_power ?? "",
      network_coverage: row.network_coverage ?? "",
      distance_to_lga_hq_km: row.distance_to_lga_hq_km ?? "",
    })),
    access: parseCsv(accessRaw) as AccessRow[],
  };
  return cache;
}

export const PACK_NOTE =
  "Synthetic demo data from the AI4Elections starter pack. Fictional places, people and events. Not for inference about a real election.";
