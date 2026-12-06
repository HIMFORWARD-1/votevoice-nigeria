import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Listen, inputClass } from "@/components/blocks";
import { HumanNote, DemoBanner } from "@/components/facts-view";
import { DANGER_LINE, INEC_SITE, OBSERVER_SITE, REPORT_BODY, REPORT_TITLE } from "@/content/inec-notes";
import { say, type Lang } from "@/content/lang";
import { loadPack } from "@/lib/datasets";
import { stripIdentifiers } from "@/lib/guard";
import { t } from "@/content/ui";
import { useA11y, useMemory } from "@/lib/prefs";
import { saveRecord } from "@/lib/local-records";
import { INCIDENT_LABELS, INCIDENT_TYPES, STATES } from "@/lib/records";

const CATS = INCIDENT_TYPES.map((id) => [id, INCIDENT_LABELS[id]] as const);
type Cat = (typeof INCIDENT_TYPES)[number];

export const Route = createFileRoute("/incidents")({
  head: () => ({ meta: [{ title: "Report an incident | VoteVoice Nigeria" }] }),
  component: IncidentPage,
});

function IncidentPage() {
  const [prefs] = useA11y();
  const [memory, update] = useMemory();
  const [category, setCategory] = useState<Cat>("late_materials");
  const [state, setState] = useState("");
  const [lga, setLga] = useState("");
  const [sample, setSample] = useState(false);
  const [time, setTime] = useState("");
  const [description, setDescription] = useState("");
  const [photoNote, setPhotoNote] = useState("");
  const [preview, setPreview] = useState("");
  const pack = loadPack().incidents.slice(0, 6);
  const counts = new Map<string, number>();
  for (const row of loadPack().incidents) counts.set(row.state, (counts.get(row.state) ?? 0) + 1);
  for (const note of memory.incidents) {
    if (!note.state) continue;
    counts.set(note.state, (counts.get(note.state) ?? 0) + 1);
  }
  const bars = [...counts.entries()].filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]);
  const max = bars[0]?.[1] ?? 1;

  function save(next: { category: Cat; state: string; lga: string; time: string; description: string; hasPhoto: boolean }) {
    const clean = stripIdentifiers(next.description);
    if (!next.state.trim()) {
      setPhotoNote("Please choose a state.");
      return;
    }
    const hour = next.time ? new Date(next.time).getHours() : null;
    void saveRecord({
      kind: "incident",
      category: next.category,
      state: next.state,
      lga: next.lga,
      hour: hour != null && Number.isFinite(hour) ? hour : null,
      has_photo: next.hasPhoto,
      is_sample: sample,
    }).then((where) =>
      setPhotoNote(
        where === "database"
          ? "Saved. The category, state, LGA and hour were added to the shared anonymous counts. Your note and photo stay on this phone. Unverified citizen report – not an official finding."
          : "Saved on this phone. Unverified citizen report – not an official finding.",
      ),
    );
    update((current) => ({
      ...current,
      incidents: [
        {
          id: `local-${Date.now()}`,
          category: next.category,
          state: next.state.trim().slice(0, 40),
          lga: next.lga.trim().slice(0, 40),
          pu: "",
          time: next.time.slice(0, 40),
          description: clean,
          hasPhoto: next.hasPhoto,
          at: new Date().toISOString(),
        },
        ...current.incidents,
      ],
    }));
    setDescription("");
    setPreview("");
    setSample(false);
  }

  function trySample() {
    setCategory("late_materials");
    setState("Plateau");
    setLga("Jos North");
    setSample(true);
    setTime("2027-01-16T09:30");
    setDescription("Practice note. Materials arrived late at the unit. This is not a real report and it is not sent anywhere.");
    setPhotoNote("");
  }

  function onPhoto(file: File | undefined) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 480 / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) return;
        if (preview) URL.revokeObjectURL(preview);
        setPreview(URL.createObjectURL(blob));
        setPhotoNote("Photo redrawn in the browser. Location data removed. It stays on this phone and is not uploaded.");
      }, "image/jpeg", 0.7);
      URL.revokeObjectURL(url);
    };
    image.src = url;
  }

  return (
    <div className="flex flex-col gap-4">
      <DemoBanner />
      <h1 className="font-serif text-3xl">Report an incident</h1>
      <p data-read>{t(prefs.lang, "safetyShort")}</p>
      <p className="text-sm">{t(prefs.lang, "noPersonal")}</p>
      <button type="button" className="min-h-11 self-start rounded-full border border-green px-4 font-semibold text-green" onClick={trySample}>
        Try sample report
      </button>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          save({ category, state, lga, time, description, hasPhoto: Boolean(preview) });
        }}
      >
        <label className="flex flex-col gap-1 font-semibold">
          Category
          <select className={inputClass} value={category} onChange={(event) => setCategory(event.target.value as Cat)}>
            {CATS.map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          State
          <select className={inputClass} value={state} required onChange={(event) => setState(event.target.value)}>
            <option value="">Choose a state</option>
            {STATES.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 font-semibold">LGA (optional)<input className={inputClass} value={lga} maxLength={60} onChange={(event) => setLga(event.target.value)} /></label>
        <p className="text-sm leading-snug text-muted">We keep only the state and LGA. Do not type a polling unit code, a name, a phone number, a VIN or a PVC number.</p>
        <label className="flex flex-col gap-1 font-semibold">Time<input className={inputClass} type="datetime-local" value={time} onChange={(event) => setTime(event.target.value)} /></label>
        <label className="flex flex-col gap-1 font-semibold">What you saw (stays on this phone)<textarea className={`${inputClass} min-h-24`} value={description} maxLength={500} onChange={(event) => setDescription(event.target.value)} /></label>
        <label className="flex flex-col gap-1 font-semibold">
          Optional photo
          <input className="text-sm" type="file" accept="image/*" aria-label="Optional photo" onChange={(event) => void onPhoto(event.target.files?.[0])} />
        </label>
        <p className="text-sm font-semibold leading-snug">Photos stay on this phone and are redrawn to strip GPS and location data. They are not uploaded.</p>
        {preview ? <img src={preview} alt="Redrawn photo without location data" className="art max-h-48 rounded-xl object-contain" /> : null}
        {photoNote ? <p className="text-sm">{photoNote}</p> : null}
        <button type="submit" className="min-h-11 rounded-full bg-green font-semibold text-on-green">Save report</button>
      </form>
      <OfficialReport lang={prefs.lang} />
      <h2 className="font-serif text-2xl">On this device</h2>
      {memory.incidents.length === 0 ? <p className="text-sm">No note yet.</p> : null}
      {memory.incidents.map((item) => (
        <article key={item.id} className="rounded-card border border-line bg-card p-3 text-sm">
          <p className="font-semibold">Unverified citizen report – not an official finding.</p>
          <p className="mt-1">{item.category.replaceAll("_", " ")} · {item.state}{item.lga ? ` · ${item.lga}` : ""} · {item.time || item.at.slice(0, 16)}</p>
          <p className="mt-1">{item.description}</p>
        </article>
      ))}
      <h2 className="font-serif text-2xl">Starter pack, by state</h2>
      <p className="text-sm text-muted">{t(prefs.lang, "demoData")}. Not a basemap. {t(prefs.lang, "gapNote")} A note saved on this phone is added to the matching state.</p>
      <ul className="flex flex-col gap-2" aria-label="State counts">
        {bars.map(([name, count]) => (
          <li key={name} className="flex items-center gap-2 text-sm">
            <span className="w-24 shrink-0">{name}</span>
            <span className="h-3 rounded-full bg-green" style={{ width: `${Math.max(8, (count / max) * 100)}%` }} />
            <span>{count}</span>
          </li>
        ))}
      </ul>
      <h2 className="font-serif text-xl">Sample rows</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="py-2 pr-2">When</th>
              <th className="py-2 pr-2">Place</th>
              <th className="py-2">Note</th>
            </tr>
          </thead>
          <tbody>
            {pack.map((row) => (
              <tr key={row.incident_id} className="border-b border-line align-top">
                <td className="py-2 pr-2">{row.timestamp.slice(0, 16).replace("T", " ")}</td>
                <td className="py-2 pr-2">{row.state}</td>
                <td className="py-2">{row.category.replaceAll("_", " ")}. Unverified citizen report – not an official finding.</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <HumanNote />
    </div>
  );
}

function OfficialReport({ lang }: { lang: Lang }) {
  const title = say(REPORT_TITLE, lang);
  const body = say(REPORT_BODY, lang);
  const danger = say(DANGER_LINE, lang);
  return (
    <article className="rounded-card border border-line bg-card p-4">
      <h2 className="font-serif text-xl">{title}</h2>
      <p className="mt-2 leading-relaxed">{body}</p>
      <p className="mt-3 flex flex-col gap-2 font-semibold">
        <a className="text-green underline" href="https://www.inecnigeria.org" target="_blank" rel="noopener noreferrer">
          {say(INEC_SITE, lang)} — inecnigeria.org
        </a>
        <a className="text-green underline" href="https://observergroups.inecnigeria.org" target="_blank" rel="noopener noreferrer">
          {say(OBSERVER_SITE, lang)}
        </a>
      </p>
      <p className="mt-3 rounded-xl bg-clay-bg p-3 font-semibold leading-relaxed text-clay">
        {danger}{" "}
        <a className="underline" href="tel:112">
          112
        </a>
      </p>
      <Listen text={`${title}. ${body}. ${danger} 112.`} lang={lang} />
    </article>
  );
}
