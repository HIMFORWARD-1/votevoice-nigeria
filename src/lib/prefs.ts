import { useSyncExternalStore } from "react";
import type { Lang } from "@/content/lang";

export type A11y = {
  lang: Lang;
  large: boolean;
  contrast: boolean;
  simple: boolean;
  autoRead: boolean;
  lowData: boolean;
};

const KEY = "votevoice-prefs-v1";

export const defaultA11y: A11y = {
  lang: "en",
  large: false,
  contrast: false,
  simple: false,
  autoRead: false,
  lowData: false,
};

let current: A11y = defaultA11y;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function applyA11y(next: A11y) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.lang = next.lang === "pcm" ? "en" : next.lang;
  root.classList.toggle("a11y-lg", next.large);
  root.classList.toggle("a11y-contrast", next.contrast);
  root.classList.toggle("low-data", next.lowData);
  root.dataset.simple = next.simple ? "1" : "0";
}

function readStored(): A11y {
  if (typeof window === "undefined") return defaultA11y;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultA11y;
    const parsed = JSON.parse(raw) as Partial<A11y>;
    const lang = parsed.lang;
    const safeLang: Lang = lang === "pcm" || lang === "ig" || lang === "ha" || lang === "yo" ? lang : "en";
    return { ...defaultA11y, ...parsed, lang: safeLang };
  } catch {
    return defaultA11y;
  }
}

let live = false;

export function hydratePrefs() {
  if (live || typeof window === "undefined") return;
  live = true;
  current = readStored();
  applyA11y(current);
  bootMemory();
  emit();
  for (const listener of memoryListeners) listener();
}

export function useA11y(): [A11y, (patch: Partial<A11y>) => void] {
  const prefs = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => (live ? current : defaultA11y),
    () => defaultA11y,
  );
  function update(patch: Partial<A11y>) {
    live = true;
    current = { ...current, ...patch };
    window.localStorage.setItem(KEY, JSON.stringify(current));
    applyA11y(current);
    emit();
  }
  return [prefs, update];
}

export type ReviewItem = {
  id: string;
  text: string;
  suggested: string;
  claimId: string | null;
  harm: number;
  confidence: number;
  status: "open" | "confirmed" | "set_aside";
  at: string;
};

export type StoredIncident = {
  id: string;
  category: string;
  state: string;
  lga: string;
  pu: string;
  time: string;
  description: string;
  hasPhoto: boolean;
  at: string;
};

export type Memory = {
  checks: Record<string, boolean>;
  reviews: ReviewItem[];
  incidents: StoredIncident[];
  wrong: Record<string, number>;
};

const MEM = "votevoice-memory-v1";
const EMPTY_MEMORY: Memory = { checks: {}, reviews: [], incidents: [], wrong: {} };

function cloneMemory(): Memory {
  return { checks: {}, reviews: [], incidents: [], wrong: {} };
}

let memory: Memory = EMPTY_MEMORY;
const memoryListeners = new Set<() => void>();
let memoryBooted = false;

function bootMemory() {
  if (memoryBooted || typeof window === "undefined") return;
  memoryBooted = true;
  try {
    const raw = window.localStorage.getItem(MEM);
    memory = raw ? { ...cloneMemory(), ...(JSON.parse(raw) as Memory) } : cloneMemory();
  } catch {
    memory = cloneMemory();
  }
}

function saveMemory() {
  const safe: Memory = {
    ...memory,
    incidents: memory.incidents.slice(0, 40),
    reviews: memory.reviews.slice(0, 80),
  };
  memory = safe;
  window.localStorage.setItem(MEM, JSON.stringify(safe));
  for (const listener of memoryListeners) listener();
}

export function useMemory(): [Memory, (recipe: (current: Memory) => Memory) => void] {
  const value = useSyncExternalStore(
    (listener) => {
      memoryListeners.add(listener);
      return () => memoryListeners.delete(listener);
    },
    () => (live ? memory : EMPTY_MEMORY),
    () => EMPTY_MEMORY,
  );
  function update(recipe: (current: Memory) => Memory) {
    bootMemory();
    memory = recipe(memory);
    saveMemory();
  }
  return [value, update];
}
