import type { PhotoDetails } from "@/lib/photo-meta";
import type { SheetRecord } from "@/lib/records";
import { parseCount, type CheckRow, type SheetInput } from "@/lib/sheet-math";

/** BVAS devices report themselves in the camera make/model (for example EMP2920). */
export function photoClass(details: PhotoDetails): SheetRecord["photo_details"] {
  if (!details.found) return "none_found";
  return /\b(bvas|emp ?\d{3,4})\b/i.test(details.device) ? "bvas" : "other_device";
}

/** Figures and outcomes only. Party names are never stored. */
export function sheetRecord(
  input: SheetInput,
  rows: CheckRow[],
  marks: string[],
  photo: SheetRecord["photo_details"],
  isSample: boolean,
): SheetRecord {
  const parties = input.parties.filter((party) => party.name.trim() || party.figures.trim() || party.words.trim());
  const figures = parties.map((party) => parseCount(party.figures));
  const total = figures.length && figures.every((v) => v != null) ? (figures as number[]).reduce((a, b) => a + b, 0) : null;
  const failed = rows.filter((row) => !row.ok && row.id !== "used").map((row) => row.id);
  const flags = [...new Set([...failed, ...marks])];
  return {
    kind: "sheet",
    registered: parseCount(input.registered),
    accredited: parseCount(input.accredited),
    issued: parseCount(input.issued),
    unused: parseCount(input.unused),
    spoiled: parseCount(input.spoiled),
    rejected: parseCount(input.rejected),
    valid: parseCount(input.valid),
    party_count: parties.length,
    party_total: total,
    checks_passed: rows.filter((row) => row.ok).length,
    checks_flagged: flags.length,
    flags,
    photo_details: photo,
    is_sample: isSample,
  };
}
