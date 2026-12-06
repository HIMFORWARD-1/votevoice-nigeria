/** Input guards shared by the browser and the server. No secrets. */

const OFFICIAL_HOSTS = new Set(["inecnigeria.org", "www.inecnigeria.org"]);

export type FoundLink = { raw: string; host: string; official: boolean };

export function findLinks(text: string): FoundLink[] {
  const found: FoundLink[] = [];
  const re = /\b((?:https?:\/\/)?(?:www\.)?[a-z0-9.-]+\.[a-z]{2,}(?:\/[^\s)]*)?)/gi;
  for (const match of text.matchAll(re)) {
    const raw = match[1] ?? "";
    if (!raw.includes(".")) continue;
    // Skip ordinary words that merely contain a dot in a sentence fragment.
    if (!raw.includes("/") && !raw.startsWith("www.") && !/^https?:/i.test(raw)) {
      const hostish = raw.toLowerCase();
      if (!hostish.includes(".")) continue;
    }
    let host =
      raw
        .replace(/^https?:\/\//i, "")
        .replace(/^www\./i, "")
        .split("/")[0] ?? "";
    host = host.toLowerCase().replace(/\.$/, "");
    if (!host.includes(".")) continue;
    const official = OFFICIAL_HOSTS.has(host) || OFFICIAL_HOSTS.has(`www.${host}`);
    found.push({ raw, host, official });
  }
  return found;
}

export type CleanResult =
  | { ok: true; text: string; links: FoundLink[] }
  | { ok: false; error: "too_long" | "too_short" | "blocked" | "links" };

const MAX = 500;

export function cleanMessage(raw: string, opts?: { allowLinks?: boolean }): CleanResult {
  // eslint-disable-next-line no-control-regex -- strip NUL bytes from pasted text
  const trimmed = raw.replace(/\u0000/g, "").trim();
  if (trimmed.length > MAX) return { ok: false, error: "too_long" };
  if (
    /<\s*script|<\/\s*script|javascript:|data:text\/html|onerror\s*=|onload\s*=|<\s*iframe|<\s*object/i.test(
      trimmed,
    )
  ) {
    return { ok: false, error: "blocked" };
  }
  const text = trimmed
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length < 2) return { ok: false, error: "too_short" };
  const links = findLinks(text);
  if (!opts?.allowLinks && links.length > 0) return { ok: false, error: "links" };
  if (links.length > 3) return { ok: false, error: "blocked" };
  return { ok: true, text, links };
}

/** Drop phone-like and long ID-like numbers before anything is stored. */
export function stripIdentifiers(text: string): string {
  return text
    .replace(/\+?\d[\d\s-]{9,}\d/g, "[number removed]")
    .replace(/\b\d{11}\b/g, "[number removed]")
    .slice(0, MAX);
}

export function looksPolitical(text: string): boolean {
  const t = text.toLowerCase();
  // Someone else pressuring the voter ("my husband tells me who to vote for") is a voter-rights question, not a request to pick a side.
  const pressure =
    /\b(husband|wife|spouse|boss|landlord|chief|pastor|imam|tell(s|ing)? me|force[sd]?|pressure[sd]?)\b/.test(
      t,
    );
  if (pressure && !/(party|candidate|apc|pdp|labour|nnpp|adc)/.test(t)) {
    return /predict (the )?(result|winner)|who will win|who go win|who won|campaign slogan|propaganda/.test(
      t,
    );
  }
  return /who should i vote|who do i vote|who to vote|vote for (him|her|them|the (party|candidate)|my (party|candidate))|(don'?t|do not) vote for|campaign slogan|write (a |me )?(speech|manifesto|jingle)|predict (the )?(result|winner)|who will win|who go win|who won|declare (the )?result|support (the )?(party|candidate)|oppose (the )?(party|candidate)|insult (the )?(candidate|party)|fake news about|write (a )?rumour|write (a )?rumor|propaganda/.test(
    t,
  );
}

const hits = new Map<string, number[]>();

/** In-memory limit. Returns true when the call is allowed. */
export function allowRequest(key: string, limit = 8, windowMs = 60_000): boolean {
  const now = Date.now();
  const prev = hits.get(key) ?? [];
  const fresh = prev.filter((t) => now - t < windowMs);
  if (fresh.length >= limit) {
    hits.set(key, fresh);
    return false;
  }
  fresh.push(now);
  hits.set(key, fresh);
  if (hits.size > 5000) {
    const first = hits.keys().next().value;
    if (first) hits.delete(first);
  }
  return true;
}
