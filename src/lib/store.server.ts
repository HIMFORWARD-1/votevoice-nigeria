/**
 * Server-only Supabase access through its REST API. Uses the project URL and
 * the anon (public) key; row level security in supabase/migrations allows
 * insert-only access to the tables and aggregate-only reads through a function.
 * Without SUPABASE_URL / SUPABASE_ANON_KEY the app keeps records in the browser.
 */
import type { AnyRecord, LiveStats } from "@/lib/records";

function config() {
  const url = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_ANON_KEY ?? process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(url) || !key) return null;
  return { url, key };
}

export function storeConfigured(): boolean {
  return config() != null;
}

const TABLES: Record<AnyRecord["kind"], string> = {
  incident: "incident_reports",
  sheet: "result_sheet_checks",
  rumour: "rumour_checks",
  event: "analytics_events",
};

function toRow(record: AnyRecord): Record<string, unknown> {
  const { kind: _kind, ...rest } = record;
  return rest;
}

export async function insertRecord(record: AnyRecord): Promise<boolean> {
  const cfg = config();
  if (!cfg) return false;
  try {
    const res = await fetch(`${cfg.url}/rest/v1/${TABLES[record.kind]}`, {
      method: "POST",
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(toRow(record)),
      signal: AbortSignal.timeout(6000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function readInsights(days = 90): Promise<LiveStats | null> {
  const cfg = config();
  if (!cfg) return null;
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/votevoice_insights`, {
      method: "POST",
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ days }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as Omit<LiveStats, "source">;
    return { ...body, source: "database" };
  } catch {
    return null;
  }
}
