export type PartyInput = { name: string; figures: string; words: string };

export type SheetInput = {
  registered: string;
  accredited: string;
  issued: string;
  unused: string;
  spoiled: string;
  rejected: string;
  valid: string;
  parties: PartyInput[];
};

export type WordRow = {
  id: "words";
  key: string;
  ok: boolean;
  party: string;
  figure: number | null;
  wordValue: number | null;
};

export type SumRow = {
  id: "parties" | "used" | "issued" | "usedCap" | "accredCap";
  ok: boolean;
  parts: Array<number | null>;
  total: number | null;
  other: number | null;
};

export type CheckRow = WordRow | SumRow;

const ONES: Record<string, number> = {
  zero: 0,
  nil: 0,
  nought: 0,
  naught: 0,
  none: 0,
  nothing: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};

const TENS: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

const SKIP = new Set(["and", "a", "only", "vote", "votes", "ballot", "ballots"]);

export function parseCount(raw: string): number | null {
  const text = raw.trim().replace(/[, ]/g, "");
  if (!/^\d+$/.test(text)) return null;
  const value = Number(text);
  if (!Number.isSafeInteger(value)) return null;
  return value;
}

/** English number words as written on Form EC8A, or digits. Null if the words cannot be read. */
export function parseNumberWords(raw: string): number | null {
  const text = raw
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/-/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return null;
  if (/^(no|nil|none|zero|nought|naught|nothing)( votes?)?$/.test(text)) return 0;
  const tokens = text.split(" ").filter((token) => !SKIP.has(token));
  if (tokens.length === 0) return null;
  let total = 0;
  let current = 0;
  let seen = false;
  for (const token of tokens) {
    if (/^\d+$/.test(token)) {
      const value = Number(token);
      if (!Number.isSafeInteger(value)) return null;
      current += value;
      seen = true;
      continue;
    }
    if (token in ONES) {
      current += ONES[token];
      seen = true;
      continue;
    }
    if (token in TENS) {
      current += TENS[token];
      seen = true;
      continue;
    }
    if (token === "hundred") {
      current = (current || 1) * 100;
      seen = true;
      continue;
    }
    if (token === "thousand" || token === "million") {
      const scale = token === "thousand" ? 1000 : 1_000_000;
      if (!Number.isSafeInteger((current || 1) * scale)) return null;
      total += (current || 1) * scale;
      current = 0;
      seen = true;
      continue;
    }
    return null;
  }
  if (!seen) return null;
  const sum = total + current;
  return Number.isSafeInteger(sum) ? sum : null;
}

function add(values: Array<number | null>): number | null {
  if (values.some((value) => value == null)) return null;
  const sum = (values as number[]).reduce((left, right) => left + right, 0);
  return Number.isSafeInteger(sum) ? sum : null;
}

function activeParties(parties: PartyInput[]) {
  return parties.filter((party) => party.name.trim() || party.figures.trim() || party.words.trim());
}

export function checkSheet(input: SheetInput): CheckRow[] {
  const registered = parseCount(input.registered);
  const accredited = parseCount(input.accredited);
  const issued = parseCount(input.issued);
  const unused = parseCount(input.unused);
  const spoiled = parseCount(input.spoiled);
  const rejected = parseCount(input.rejected);
  const valid = parseCount(input.valid);
  const parties = activeParties(input.parties);
  const partyFigures = parties.map((party) => parseCount(party.figures));
  const partySum = parties.length > 0 ? add(partyFigures) : null;
  const used = add([valid, rejected, spoiled]);
  const issuedSum = add([used, unused]);

  const rows: CheckRow[] = [
    {
      id: "parties",
      ok: partySum != null && valid != null && partySum === valid,
      parts: partyFigures,
      total: partySum,
      other: valid,
    },
    {
      id: "used",
      ok: used != null,
      parts: [valid, rejected, spoiled],
      total: used,
      other: null,
    },
    {
      id: "issued",
      ok: issuedSum != null && issued != null && issuedSum === issued,
      parts: [used, unused],
      total: issuedSum,
      other: issued,
    },
    {
      id: "usedCap",
      ok: used != null && accredited != null && used <= accredited,
      parts: [used],
      total: used,
      other: accredited,
    },
    {
      id: "accredCap",
      ok: accredited != null && registered != null && accredited <= registered,
      parts: [accredited],
      total: accredited,
      other: registered,
    },
  ];

  parties.forEach((party, index) => {
    const figure = partyFigures[index];
    const wordValue = figure == null && !party.words.trim() ? null : parseNumberWords(party.words);
    rows.push({
      id: "words",
      key: `words-${index}`,
      ok: figure != null && wordValue != null && figure === wordValue,
      party: party.name.trim() || String(index + 1),
      figure,
      wordValue,
    });
  });

  if (parties.length === 0) {
    rows.push({
      id: "words",
      key: "words-none",
      ok: false,
      party: "",
      figure: null,
      wordValue: null,
    });
  }

  return rows;
}

export const SAMPLE_SHEET: SheetInput = {
  registered: "450",
  accredited: "312",
  issued: "320",
  unused: "8",
  spoiled: "2",
  rejected: "5",
  valid: "305",
  parties: [
    { name: "Party A", figures: "140", words: "one hundred and forty" },
    { name: "Party B", figures: "100", words: "one hundred" },
    { name: "Party C", figures: "65", words: "sixty-five" },
  ],
};
