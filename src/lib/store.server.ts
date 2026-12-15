/**
 * Server-only Supabase access through its REST API. Uses the project URL and
 * the public (publishable / anon) key; row level security in supabase/schema.sql
 * allows insert-only access to the tables and aggregate-only reads through a function.
 * SUPABASE_URL and SUPABASE_ANON_KEY (or SUPABASE_PUBLISHABLE_KEY) override the
 * built-in public defaults. If the database cannot be reached, records stay on the device.
 */
import type { AnyRecord, LiveStats } from "@/lib/records";

// Public values: safe to keep in source (they only allow what the row level security rules allow).
const DEFAULT_URL = "https://qupxwmhoabopnsuezipr.supabase.co";
const DEFAULT_KEY = "sb_publishable_ub9uGSqKx6DLVsHQEKz0eQ_ZEo9GjIx";

function config() {
  const url = (process.env.SUPABASE_URL || DEFAULT_URL).replace(/\/+$/, "");
  const key = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || DEFAULT_KEY;
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(url) || !key) return null;
  return { url, key };
}

/** Publishable keys go in the apikey header only; legacy anon keys are JWTs and also go in Authorization. */
function headers(key: string): Record<string, string> {
  const base: Record<string, string> = { apikey: key, "Content-Type": "application/json" };
  if (key.startsWith("eyJ")) base.Authorization = `Bearer ${key}`;
  return base;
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
      headers: { ...headers(cfg.key), Prefer: "return=minimal" },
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
      headers: headers(cfg.key),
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
