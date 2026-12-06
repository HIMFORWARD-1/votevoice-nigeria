import { useSyncExternalStore } from "react";
import { recordServer } from "@/lib/civic.functions";
import { sanitizeRecord, type AnyRecord, type StoredRecord } from "@/lib/records";

const KEY = "votevoice-records-v1";
const MAX = 1000;
const EMPTY: StoredRecord[] = [];

let cache: StoredRecord[] | null = null;
const listeners = new Set<() => void>();

function read(): StoredRecord[] {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as StoredRecord[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: StoredRecord[]) {
  cache = next.slice(0, MAX);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* storage full or blocked: keep in memory */
  }
  for (const listener of listeners) listener();
}

/**
 * Keep an anonymous record on this device and send it to the shared database
 * when one is connected. Returns where it ended up.
 */
export async function saveRecord(record: AnyRecord): Promise<"database" | "device"> {
  const clean = sanitizeRecord(record);
  if (!clean) return "device";
  write([{ ...clean, at: new Date().toISOString() }, ...read()]);
  try {
    const result = await recordServer({ data: clean });
    return result.stored === "database" ? "database" : "device";
  } catch {
    return "device";
  }
}

/** Keep a record on this device only (the server already logged it). */
export function keepLocal(record: AnyRecord) {
  const clean = sanitizeRecord(record);
  if (!clean) return;
  write([{ ...clean, at: new Date().toISOString() }, ...read()]);
}

export function clearLocalRecords() {
  write([]);
}

export function useLocalRecords(): StoredRecord[] {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => read(),
    () => EMPTY,
  );
}
