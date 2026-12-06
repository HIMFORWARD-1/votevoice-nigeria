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
import { explainSheetServer } from "@/lib/civic.functions";
import { saveRecord } from "@/lib/local-records";
import { photoClass, sheetRecord } from "@/lib/sheet-record";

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
  const [fromSample, setFromSample] = useState(false);
  const [explain, setExplain] = useState<{ text: string; ai: boolean } | null>(null);
  const [explaining, setExplaining] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo.url);
    };
  }, [photo]);

  function clearResult() {
    setRows(null);
    setSampleOn(false);
    setFromSample(false);
    setExplain(null);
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
    setExplain(null);
    setFail("");
    setSampleOn(true);
    setFromSample(true);
  }

  function onCheck() {
    setPending(true);
    setFail("");
    setSampleOn(false);
    window.setTimeout(() => {
      try {
        const result = checkSheet({ ...counts, parties });
        setRows(result);
        setPending(false);
        window.setTimeout(() => resultsRef.current?.focus(), 0);
        void afterCheck(result);
      } catch {
        setRows(null);
        setFail(TRY_AGAIN);
        setPending(false);
      }
    }, 450);
  }

  async function afterCheck(result: CheckRow[]) {
    const marks = [corrections ? "corrections" : "", signatures ? "signatures" : ""].filter(Boolean);
    void saveRecord(
      sheetRecord({ ...counts, parties }, result, marks, photo ? photoClass(photo.details) : "not_provided", fromSample),
    );
    const flagged = result.filter((row) => !row.ok).length + marks.length;
    const lines = [
      ...result.map((row) => `${rowTitle(row, "en")}: ${row.ok ? "adds up" : "please review"}. ${rowDetail(row, "en")}`),
      ...(corrections ? ["The voter marked corrections or overwriting on the sheet."] : []),
      ...(signatures ? ["The voter marked that signatures are missing."] : []),
    ];
    const fallback = localExplain(result, marks.length, lang);
    setExplain({ text: fallback, ai: false });
    setExplaining(true);
    try {
      const reply = await explainSheetServer({ data: { lines, lang, flagged } });
      if (reply.ok) setExplain({ text: reply.text, ai: true });
    } catch {
      /* keep the built-in explanation */
    } finally {
      setExplaining(false);
    }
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
          {explain ? (
            <article className="rounded-card border border-sky bg-sky-bg p-4" aria-live="polite">
              <h2 className="font-serif text-xl">{say(EXPLAIN_TITLE, lang)}</h2>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed">{explain.text}</p>
              <p className="mt-2 text-sm text-muted">
                {explaining ? say(EXPLAIN_WAIT, lang) : explain.ai ? say(EXPLAIN_AI, lang) : say(EXPLAIN_BUILTIN, lang)}
              </p>
              <Listen text={explain.text} lang={lang} />
            </article>
          ) : null}
        </div>
      ) : null}
      <MetadataExplainer lang={lang} />
      <p className="rounded-card border border-line bg-card p-4 text-sm leading-relaxed">{say(SHEET_DISCLAIMER, lang)}</p>
    </div>
  );
}

const EXPLAIN_TITLE = p("What this means", "Wetin this one mean", "Ihe nke a pụtara", "Abin da wannan ke nufi", "Ohun tí èyí túmọ̀ sí");
const EXPLAIN_WAIT = p("Writing a plain-language explanation…", "We dey write am for simple words…", "Na-ede nkọwa dị mfe…", "Ana rubuta bayani mai sauƙi…", "À ń kọ àlàyé tó rọrùn…");
const EXPLAIN_AI = p(
  "Explained by Google Gemini from the figures only. Review before you rely on it.",
  "Google Gemini explain am from only the numbers. Check am well before you use am.",
  "Google Gemini kọwara ya site na ọnụọgụ naanị. Lelee ya tupu ị dabere na ya.",
  "Google Gemini ne ya bayyana daga lambobi kawai. Ka duba kafin ka dogara da shi.",
  "Google Gemini ló ṣàlàyé rẹ̀ láti inú nọ́ńbà nìkan. Ṣàyẹ̀wò kí o tó gbẹ́kẹ̀lé e.",
);
const EXPLAIN_BUILTIN = p(
  "Built-in explanation from the checks above.",
  "Explanation from the checks wey dey up.",
  "Nkọwa sitere na nlele ndị dị n'elu.",
  "Bayani daga binciken da ke sama.",
  "Àlàyé láti inú àyẹ̀wò tó wà lókè.",
);
const SHEET_DISCLAIMER = p(
  "This checker only does arithmetic on the figures you type. It cannot see the real sheet, it does not say who won, and a flag is not proof of wrongdoing. Only INEC declares election results. The figures are saved without any place or photo, to count how many checks pass.",
  "This checker na only arithmetic e dey do for the numbers wey you type. E no fit see the real sheet, e no dey talk who win, and flag no be proof say person do wrong. Na only INEC fit announce election result. We dey save only the numbers, no place, no photo, to count how many checks pass.",
  "Ihe nlele a na-agbakọ naanị ọnụọgụ ị pịnyere. Ọ pụghị ịhụ ezigbo akwụkwọ ahụ, ọ naghị ekwu onye meriri, ọkọlọtọ abụghị ihe akaebe nke mmejọ. Naanị INEC na-ekwupụta nsonaazụ ntuli aka. A na-echekwa ọnụọgụ naanị, na-enweghị ebe ma ọ bụ foto.",
  "Wannan mai dubawa yana lissafi ne kawai akan lambobin da ka rubuta. Ba ya ganin ainihin takardar, ba ya faɗin wanda ya ci, kuma alama ba shaida ce ta laifi ba. INEC kaɗai ke bayyana sakamakon zaɓe. Ana adana lambobi kawai, ba wuri ko hoto.",
  "Olùyẹ̀wò yìí ń ṣe ìṣirò lórí nọ́ńbà tí o tẹ̀ nìkan. Kò lè rí ìwé gidi, kò sọ ẹni tó borí, àmì kì í sì í ṣe ẹ̀rí àṣìṣe. INEC nìkan ló ń kéde èsì ìdìbò. Nọ́ńbà nìkan là ń fipamọ́, láìsí ibi tàbí fọ́tò.",
);

function localExplain(rows: CheckRow[], marks: number, lang: Lang): string {
  const bad = rows.filter((row) => !row.ok);
  if (bad.length === 0 && marks === 0) {
    return say(
      p(
        "All the figures you typed add up. This does not mean the sheet is correct, and it does not say who won. Only INEC declares results.",
        "All the numbers wey you type add up. E no mean say the sheet correct, and e no talk who win. Na only INEC fit announce result.",
        "Ọnụọgụ niile ị pịnyere dakọrọ. Nke a apụtaghị na akwụkwọ ahụ ziri ezi, ọ naghị ekwu onye meriri. Naanị INEC na-ekwupụta nsonaazụ.",
        "Duk lambobin da ka rubuta sun daidaita. Wannan ba yana nufin takardar daidai ba ce, kuma ba ya faɗin wanda ya ci. INEC kaɗai ke bayyana sakamako.",
        "Gbogbo nọ́ńbà tí o tẹ̀ ló bára mu. Èyí kò túmọ̀ sí pé ìwé náà tọ́, kò sì sọ ẹni tó borí. INEC nìkan ló ń kéde èsì.",
      ),
      lang,
    );
  }
  const names = bad.map((row) => rowTitle(row, lang)).join("; ");
  return say(
    p(
      `${bad.length + marks} item(s) need a second look: ${names || "the boxes you marked"}. A flag can come from a typing mistake or a hard-to-read box, so check the sheet again. This is for review only. Only INEC declares results.`,
      `${bad.length + marks} thing(s) need second look: ${names || "the boxes wey you mark"}. Flag fit come from typing mistake or box wey hard to read, so check the sheet again. Na for review only. Na only INEC fit announce result.`,
      `${bad.length + marks} ihe chọrọ nlele ọzọ: ${names || "igbe ị kara akara"}. Ọkọlọtọ nwere ike isi na mmejọ ịpị ma ọ bụ igbe siri ike ịgụ. Nke a bụ maka nlele naanị. Naanị INEC na-ekwupụta nsonaazụ.`,
      `Abu ${bad.length + marks} na buƙatar sake dubawa: ${names || "akwatunan da ka yi alama"}. Alama na iya fitowa daga kuskuren rubutu ko akwatin da ke da wuyar karantawa. Don dubawa kawai. INEC kaɗai ke bayyana sakamako.`,
      `Ohun ${bad.length + marks} nílò àyẹ̀wò kejì: ${names || "àwọn àpótí tí o sàmì sí"}. Àmì lè wá láti àṣìṣe títẹ̀ tàbí àpótí tó ṣòro láti kà. Fún àyẹ̀wò nìkan ni. INEC nìkan ló ń kéde èsì.`,
    ),
    lang,
  );
}

const META_TITLE = p(
  "What is photo metadata, and why do observers care?",
  "Wetin be photo metadata, and why observers dey look am?",
  "Gịnị bụ metadata foto, gịnị kpatara ndị na-ekiri ji achọ ya?",
  "Mene ne bayanan hoto (metadata), kuma me yasa masu lura ke kula da shi?",
  "Kí ni metadata fọ́tò, kí sì nìdí tí àwọn aláwòkàn fi ń wò ó?",
);
const META_BODY = p(
  "Many cameras save hidden details inside a photo: the device that took it, the date and time on its clock, and sometimes a location. INEC's guidelines say polling unit result sheets are sent to IReV with the BVAS device. Observers look at these details to understand how and when a sheet was photographed. Missing details are common, because many apps remove them, and they are not proof of wrongdoing. This page reads the details on your phone and never uploads the photo.",
  "Plenty camera dey keep hidden details inside photo: the device wey snap am, the date and time for the clock, and sometimes location. INEC guideline talk say polling unit result sheet suppose go IReV through BVAS. Observers dey look these details to understand how and when dem snap the sheet. If details no dey, e common, because many apps dey remove am, and e no be proof of wrong. This page dey read the details for your phone and e no dey upload the photo.",
  "Ọtụtụ igwefoto na-echekwa nkọwa zoro ezo n'ime foto: ngwaọrụ were ya, ụbọchị na oge na elekere ya, mgbe ụfọdụ ebe. Ntuziaka INEC kwuru na a na-eziga akwụkwọ nsonaazụ na IReV site na BVAS. Ndị na-ekiri na-ele nkọwa ndị a. Enweghị nkọwa bụ ihe a na-ahụkarị, ọ bụghị ihe akaebe nke mmejọ. Ibe a anaghị ebugo foto ahụ.",
  "Kyamarori da yawa suna adana bayanan ɓoye a cikin hoto: na'urar da ta ɗauka, kwanan wata da lokaci, wani lokaci kuma wuri. Ka'idojin INEC sun ce ana tura takardun sakamako zuwa IReV ta na'urar BVAS. Masu lura suna duba waɗannan bayanai. Rashin bayanai abu ne da aka saba gani, kuma ba shaida ce ta laifi ba. Wannan shafi ba ya loda hoton.",
  "Ọ̀pọ̀ kámẹ́rà ń fi àlàyé tó farasin pamọ́ sínú fọ́tò: ẹ̀rọ tó yà á, ọjọ́ àti àkókò, nígbà míì ibi tí wọ́n ti yà á. Ìlànà INEC sọ pé ìwé èsì ń lọ sí IReV nípasẹ̀ BVAS. Àwọn aláwòkàn ń wo àlàyé wọ̀nyí. Àìsí àlàyé wọ́pọ̀, kì í sì í ṣe ẹ̀rí àṣìṣe. Ojú-ìwé yìí kò gbé fọ́tò sókè.",
);
const META_SOURCE = p(
  "Background: according to Mundx Analytics (public posts, December 2026), many 2023 result photos on IReV carried phone camera details. That is their analysis, not an INEC finding.",
  "Background: according to Mundx Analytics (public posts, December 2026), many 2023 result photos for IReV get phone camera details. Na their analysis, no be INEC finding.",
  "Nkọwa: dị ka Mundx Analytics si kwuo (ozi ọha, Disemba 2026), ọtụtụ foto nsonaazụ 2023 na IReV nwere nkọwa igwefoto ekwentị. Nke ahụ bụ nyocha ha, ọ bụghị nchọpụta INEC.",
  "Bayani: a cewar Mundx Analytics (saƙonnin jama'a, Disamba 2026), hotunan sakamako da yawa na 2023 a IReV suna da bayanan kyamarar waya. Wannan nazarinsu ne, ba binciken INEC ba.",
  "Àlàyé: gẹ́gẹ́ bí Mundx Analytics ṣe sọ (àwọn ìfiránṣẹ́ gbogbogbò, December 2026), ọ̀pọ̀ fọ́tò èsì 2023 lórí IReV ní àlàyé kámẹ́rà fóònù. Ìtúpalẹ̀ wọn ni, kì í ṣe àbájáde INEC.",
);

function MetadataExplainer({ lang }: { lang: Lang }) {
  const title = say(META_TITLE, lang);
  const body = say(META_BODY, lang);
  return (
    <article id="photo-metadata" className="rounded-card border border-line bg-card p-4">
      <h2 className="font-serif text-xl">{title}</h2>
      <p className="mt-2 leading-relaxed">{body}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {say(META_SOURCE, lang)}{" "}
        <a className="font-semibold text-green underline" href="https://mundx.com/method.html" target="_blank" rel="noopener noreferrer">
          mundx.com
        </a>
      </p>
      <Listen text={`${title}. ${body}`} lang={lang} />
    </article>
  );
}

function OfficialLinks() {
  return (
    <>
      <a className="font-semibold text-green underline" href="https://www.inecnigeria.org" target="_blank" rel="noopener noreferrer">
        inecnigeria.org
      </a>
      {" / "}
      <a className="font-semibold text-green underline" href="https://irev.inecnigeria.org" target="_blank" rel="noopener noreferrer">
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
