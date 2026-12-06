import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Checking, Listen, TRY_AGAIN, inputClass } from "@/components/blocks";
import {
  ADDS_UP,
  ADD_PARTY,
  CHECK_SHEET,
  CHECK_TITLES,
  LABELS,
  MARKED_CORRECTIONS,
  MARKED_SIGNATURES,
  MARK_CORRECTIONS,
  MARK_SIGNATURES,
  MISSING_NUMBER,
  NO_PARTIES,
  OFFICIAL_LEAD,
  PARTY_FIGURES,
  PARTY_HINT,
  PARTY_NAME,
  PARTY_WORDS,
  PHOTO_ALT,
  PHOTO_FOUND,
  PHOTO_HINT,
  PHOTO_LABEL,
  PHOTO_NONE,
  PHOTO_STAYS,
  PLEASE_REVIEW,
  REMOVE_PARTY,
  REVIEW_ONLY,
  SAMPLE_NOTE,
  SHEET_INTRO,
  SHEET_TITLE,
  TRY_SAMPLE,
  WORDS_TITLE,
  WORDS_UNREAD,
  DEVICE,
  WHEN,
  WHERE,
} from "@/content/inec-notes";
import { p, say, type Lang } from "@/content/lang";
import { readPhotoDetails, type PhotoDetails } from "@/lib/photo-meta";
import { SAMPLE_SHEET, checkSheet, type CheckRow, type PartyInput, type WordRow } from "@/lib/sheet-math";
import { useA11y } from "@/lib/prefs";

export const Route = createFileRoute("/result-check")({
  head: () => ({ meta: [{ title: "Check a Result Sheet | VoteVoice Nigeria" }] }),
  component: ResultCheckPage,
});

type Counts = {
  registered: string;
  accredited: string;
  issued: string;
  unused: string;
  spoiled: string;
  rejected: string;
  valid: string;
};

type Party = PartyInput & { id: string };

const COUNT_KEYS = ["registered", "accredited", "issued", "unused", "spoiled", "rejected", "valid"] as const;

const EMPTY_COUNTS: Counts = {
  registered: "",
  accredited: "",
  issued: "",
  unused: "",
  spoiled: "",
  rejected: "",
  valid: "",
};

function newParty(seed?: PartyInput): Party {
  return {
    id: crypto.randomUUID(),
    name: seed?.name ?? "",
    figures: seed?.figures ?? "",
    words: seed?.words ?? "",
  };
}

function ResultCheckPage() {
  const [prefs] = useA11y();
  const lang = prefs.lang;
  const [counts, setCounts] = useState<Counts>(EMPTY_COUNTS);
  const [parties, setParties] = useState<Party[]>(() => [newParty(), newParty(), newParty()]);
  const [corrections, setCorrections] = useState(false);
  const [signatures, setSignatures] = useState(false);
  const [photo, setPhoto] = useState<{ url: string; details: PhotoDetails } | null>(null);
  const [sampleOn, setSampleOn] = useState(false);
  const [pending, setPending] = useState(false);
  const [fail, setFail] = useState("");
  const [rows, setRows] = useState<CheckRow[] | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo.url);
    };
  }, [photo]);

  function clearResult() {
    setRows(null);
    setSampleOn(false);
    setFail("");
  }

  function updateParty(id: string, patch: Partial<PartyInput>) {
    setParties((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    clearResult();
  }

  function onSample() {
    setCounts({
      registered: SAMPLE_SHEET.registered,
      accredited: SAMPLE_SHEET.accredited,
      issued: SAMPLE_SHEET.issued,
      unused: SAMPLE_SHEET.unused,
      spoiled: SAMPLE_SHEET.spoiled,
      rejected: SAMPLE_SHEET.rejected,
      valid: SAMPLE_SHEET.valid,
    });
    setParties(SAMPLE_SHEET.parties.map((party) => newParty(party)));
    setRows(null);
    setFail("");
    setSampleOn(true);
  }

  function onCheck() {
    setPending(true);
    setFail("");
    setSampleOn(false);
    window.setTimeout(() => {
      try {
        setRows(checkSheet({ ...counts, parties }));
        setPending(false);
        window.setTimeout(() => resultsRef.current?.focus(), 0);
      } catch {
        setRows(null);
        setFail(TRY_AGAIN);
        setPending(false);
      }
    }, 450);
  }

  async function onPhoto(file: File | undefined) {
    if (!file) {
      setPhoto(null);
      return;
    }
    const details = readPhotoDetails(new Uint8Array(await file.arrayBuffer()));
    setPhoto({ url: URL.createObjectURL(file), details });
  }

  const review = `${say(REVIEW_ONLY, lang)} ${say(OFFICIAL_LEAD, lang)} inecnigeria.org / IReV.`;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">{say(SHEET_TITLE, lang)}</h1>
      <div className="rounded-card border border-amber bg-amber-bg p-4">
        <p className="font-semibold leading-relaxed" data-read>
          {say(REVIEW_ONLY, lang)} {say(OFFICIAL_LEAD, lang)} <OfficialLinks />.
        </p>
        <Listen text={review} lang={lang} />
      </div>
      <p className="leading-relaxed">{say(SHEET_INTRO, lang)}</p>
      <button type="button" className="min-h-11 self-start rounded-full border border-green px-4 font-semibold text-green" onClick={onSample}>
        {say(TRY_SAMPLE, lang)}
      </button>
      {sampleOn ? <p role="status">{say(SAMPLE_NOTE, lang)}</p> : null}
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          onCheck();
        }}
      >
        <div className="card-grid">
          {COUNT_KEYS.map((key) => (
            <label key={key} className="flex flex-col gap-1 font-semibold">
              {say(LABELS[key], lang)}
              <input
                className={inputClass}
                inputMode="numeric"
                autoComplete="off"
                maxLength={7}
                value={counts[key]}
                aria-label={say(LABELS[key], lang)}
                onChange={(event) => {
                  const value = event.target.value;
                  setCounts((current) => ({ ...current, [key]: value }));
                  clearResult();
                }}
              />
            </label>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          <p className="leading-relaxed">{say(PARTY_HINT, lang)}</p>
          {parties.map((party, index) => (
            <article key={party.id} className="rounded-card border border-line bg-card p-4">
              <div className="grid gap-3 md:grid-cols-3">
                <label className="flex flex-col gap-1 font-semibold">
                  {say(PARTY_NAME, lang)}
                  <input
                    className={inputClass}
                    maxLength={40}
                    value={party.name}
                    aria-label={`${say(PARTY_NAME, lang)} ${index + 1}`}
                    onChange={(event) => updateParty(party.id, { name: event.target.value })}
                  />
                </label>
                <label className="flex flex-col gap-1 font-semibold">
                  {say(PARTY_FIGURES, lang)}
                  <input
                    className={inputClass}
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={7}
                    value={party.figures}
                    aria-label={`${say(PARTY_FIGURES, lang)} ${index + 1}`}
                    onChange={(event) => updateParty(party.id, { figures: event.target.value })}
                  />
                </label>
                <label className="flex flex-col gap-1 font-semibold">
                  {say(PARTY_WORDS, lang)}
                  <input
                    className={inputClass}
                    maxLength={80}
                    value={party.words}
                    aria-label={`${say(PARTY_WORDS, lang)} ${index + 1}`}
                    onChange={(event) => updateParty(party.id, { words: event.target.value })}
                  />
                </label>
              </div>
              {parties.length > 1 ? (
                <button
                  type="button"
                  className="mt-3 min-h-11 font-semibold text-green"
                  onClick={() => {
                    setParties((current) => current.filter((item) => item.id !== party.id));
                    clearResult();
                  }}
                >
                  {say(REMOVE_PARTY, lang)}
                </button>
              ) : null}
            </article>
          ))}
          {parties.length < 25 ? (
            <button
              type="button"
              className="min-h-11 self-start rounded-full border border-line bg-card px-4 font-semibold"
              onClick={() => {
                setParties((current) => [...current, newParty()]);
                clearResult();
              }}
            >
              {say(ADD_PARTY, lang)}
            </button>
          ) : null}
        </div>
        <label className="flex flex-col gap-1 font-semibold">
          {say(PHOTO_LABEL, lang)}
          <input
            className="text-base"
            type="file"
            accept="image/*"
            aria-label={say(PHOTO_LABEL, lang)}
            onChange={(event) => void onPhoto(event.target.files?.[0])}
          />
        </label>
        <p className="text-base font-semibold leading-snug">{say(PHOTO_STAYS, lang)}</p>
        {photo ? <PhotoCard lang={lang} url={photo.url} details={photo.details} /> : null}
        <label className="flex min-h-11 items-start gap-3 rounded-card border border-line bg-card p-3 font-semibold">
          <input className="mt-1 size-5 accent-green" type="checkbox" checked={corrections} onChange={(event) => setCorrections(event.target.checked)} />
          <span>{say(MARK_CORRECTIONS, lang)}</span>
        </label>
        <label className="flex min-h-11 items-start gap-3 rounded-card border border-line bg-card p-3 font-semibold">
          <input className="mt-1 size-5 accent-green" type="checkbox" checked={signatures} onChange={(event) => setSignatures(event.target.checked)} />
          <span>{say(MARK_SIGNATURES, lang)}</span>
        </label>
        <button type="submit" className="min-h-11 rounded-full bg-green px-4 font-semibold text-on-green disabled:opacity-70" disabled={pending}>
          {pending ? <Checking /> : say(CHECK_SHEET, lang)}
        </button>
      </form>
      {fail ? (
        <p className="text-sm text-clay" role="alert">
          {fail}
        </p>
      ) : null}
      {rows ? (
        <div ref={resultsRef} tabIndex={-1} className="flex flex-col gap-3 outline-none" aria-live="polite">
          <p className="rounded-card border border-amber bg-amber-bg p-4 font-semibold leading-relaxed">
            {say(REVIEW_ONLY, lang)} {say(OFFICIAL_LEAD, lang)} <OfficialLinks />.
          </p>
          <div className="card-grid">
            {rows.map((row) => {
              const ok = row.ok;
              const title = rowTitle(row, lang);
              const detail = rowDetail(row, lang);
              const status = say(ok ? ADDS_UP : PLEASE_REVIEW, lang);
              return (
                <article key={row.id === "words" ? row.key : row.id} className={`rounded-card border p-4 ${ok ? "border-green bg-sage" : "border-amber bg-amber-bg"}`}>
                  <p className={`text-base font-black ${ok ? "text-green" : "text-amber"}`}>{status}</p>
                  <h2 className="mt-1 font-serif text-xl leading-snug">{title}</h2>
                  <p className="mt-2 leading-relaxed">{detail}</p>
                  <Listen text={`${title}. ${status}. ${detail}`} lang={lang} />
                </article>
              );
            })}
          </div>
          {corrections ? <MarkNote text={say(MARKED_CORRECTIONS, lang)} lang={lang} /> : null}
          {signatures ? <MarkNote text={say(MARKED_SIGNATURES, lang)} lang={lang} /> : null}
        </div>
      ) : null}
    </div>
  );
}

function OfficialLinks() {
  return (
    <>
      <a className="font-semibold text-green underline" href="https://www.inecnigeria.org" target="_blank" rel="noopener noreferrer">
        inecnigeria.org
      </a>
      {" / "}
      <a className="font-semibold text-green underline" href="https://inecelectionresults.ng" target="_blank" rel="noopener noreferrer">
        IReV
      </a>
    </>
  );
}

function PhotoCard({ lang, url, details }: { lang: Lang; url: string; details: PhotoDetails }) {
  const heading = say(details.found ? PHOTO_FOUND : PHOTO_NONE, lang);
  const lines = [
    details.device ? `${say(DEVICE, lang)}: ${details.device}` : "",
    details.when ? `${say(WHEN, lang)}: ${details.when}` : "",
    details.where ? `${say(WHERE, lang)}: ${details.where}` : "",
  ].filter(Boolean);
  return (
    <article className="rounded-card border border-line bg-card p-4">
      <img src={url} alt={say(PHOTO_ALT, lang)} className="art max-h-56 rounded-xl object-contain" />
      <h2 className={`mt-3 font-serif text-xl ${details.found ? "text-green" : "text-amber"}`}>{heading}</h2>
      {lines.map((line) => (
        <p key={line} className="mt-1 leading-relaxed">
          {line}
        </p>
      ))}
      {details.found ? null : <p className="mt-2 leading-relaxed">{say(PHOTO_HINT, lang)}</p>}
      <Listen text={`${heading}. ${lines.join(". ")} ${details.found ? "" : say(PHOTO_HINT, lang)}`} lang={lang} />
    </article>
  );
}

function MarkNote({ text, lang }: { text: string; lang: Lang }) {
  const status = say(PLEASE_REVIEW, lang);
  return (
    <article className="rounded-card border border-amber bg-amber-bg p-4">
      <p className="text-base font-black text-amber">{status}</p>
      <p className="mt-1 leading-relaxed">{text}</p>
      <Listen text={`${status}. ${text}`} lang={lang} />
    </article>
  );
}

function rowTitle(row: CheckRow, lang: Lang) {
  if (row.id === "words") {
    const title = say(WORDS_TITLE, lang);
    return row.party ? `${title}: ${row.party}` : title;
  }
  return say(CHECK_TITLES[row.id], lang);
}

function rowDetail(row: CheckRow, lang: Lang) {
  if (row.id === "words") return wordDetail(row, lang);
  if (row.id === "parties" && row.parts.length === 0) return say(NO_PARTIES, lang);
  if (row.parts.some((part) => part == null) || row.total == null || (row.id !== "used" && row.other == null)) {
    return say(MISSING_NUMBER, lang);
  }
  const expr = `${row.parts.join(" + ")} = ${row.total}`;
  if (row.id === "parties") {
    return say(
      p(
        `Party votes ${expr}. Total valid votes on the sheet: ${row.other}.`,
        `Party votes ${expr}. Total valid votes for the sheet: ${row.other}.`,
        `Mkpụrụ vootu otu ${expr}. Mkpụrụ vootu ziri ezi niile n’akwụkwọ: ${row.other}.`,
        `Kuri'un jam'iyya ${expr}. Jimillar kuri'u masu inganci a takarda: ${row.other}.`,
        `Ìbò ẹgbẹ́ ${expr}. Àpapọ̀ ìbò tó tọ́ lórí ìwé: ${row.other}.`,
      ),
      lang,
    );
  }
  if (row.id === "used") {
    return say(
      p(
        `${expr} used ballots.`,
        `${expr} ballot wey dem use.`,
        `${expr} akwụkwọ e ji mee vootu.`,
        `${expr} takardun da aka yi amfani da su.`,
        `${expr} ìwé tí a lò.`,
      ),
      lang,
    );
  }
  if (row.id === "issued") {
    return say(
      p(
        `${expr}. Ballots issued on the sheet: ${row.other}.`,
        `${expr}. Ballot wey dem issue for the sheet: ${row.other}.`,
        `${expr}. Akwụkwọ e nyere n’akwụkwọ: ${row.other}.`,
        `${expr}. Takardun da aka bayar a takarda: ${row.other}.`,
        `${expr}. Ìwé tí a fúnni lórí ìwé: ${row.other}.`,
      ),
      lang,
    );
  }
  if (row.id === "usedCap") {
    return say(
      p(
        `${row.total} used ballots. ${row.other} accredited voters.`,
        `${row.total} ballot wey dem use. ${row.other} accredited voters.`,
        `${row.total} akwụkwọ e ji mee vootu. ${row.other} ndị a kwadoro.`,
        `${row.total} takardun da aka yi amfani da su. ${row.other} masu izini.`,
        `${row.total} ìwé tí a lò. ${row.other} olùdìbò tí a fọwọ́sí.`,
      ),
      lang,
    );
  }
  return say(
    p(
      `${row.total} accredited voters. ${row.other} registered voters.`,
      `${row.total} accredited voters. ${row.other} voters wey register.`,
      `${row.total} ndị a kwadoro. ${row.other} ndị debanyere aha.`,
      `${row.total} masu izini. ${row.other} masu rajista.`,
      `${row.total} olùdìbò tí a fọwọ́sí. ${row.other} tí wọ́n forúkọsílẹ̀.`,
    ),
    lang,
  );
}

function wordDetail(row: WordRow, lang: Lang) {
  if (!row.party && row.figure == null && row.wordValue == null) return say(NO_PARTIES, lang);
  if (row.figure == null) return say(MISSING_NUMBER, lang);
  if (row.wordValue == null) return say(WORDS_UNREAD, lang);
  return say(
    p(
      `The figures say ${row.figure}. The words say ${row.wordValue}.`,
      `The number say ${row.figure}. The words say ${row.wordValue}.`,
      `Ọnụọgụ na-ekwu ${row.figure}. Okwu na-ekwu ${row.wordValue}.`,
      `Lambar tana cewa ${row.figure}. Rubutun yana cewa ${row.wordValue}.`,
      `Nọ́ńbà sọ ${row.figure}. Ọ̀rọ̀ sọ ${row.wordValue}.`,
    ),
    lang,
  );
}
