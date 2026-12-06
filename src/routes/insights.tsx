import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ValueBars } from "@/components/charts";
import { CsvAnalyser } from "@/components/csv-analyser";
import { LiveInsights } from "@/components/insights-live";
import type { LiveStats } from "@/lib/records";
import { buildInsights, insightNumbers, type Filters } from "@/lib/analytics";
import { briefServer } from "@/lib/civic.functions";
import { loadPack } from "@/lib/datasets";
import { textPdf } from "@/lib/pdf";
import { inputClass } from "@/components/blocks";
import { DemoBanner } from "@/components/facts-view";
import { useMemory } from "@/lib/prefs";

export const Route = createFileRoute("/insights")({
  head: () => ({ meta: [{ title: "Insights | VoteVoice Nigeria" }] }),
  component: InsightsPage,
});

const EMPTY: Filters = { from: "2030-01-02", to: "2030-01-15", state: "", lga: "", language: "", topic: "" };

function InsightsPage() {
  const [memory] = useMemory();
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [ready, setReady] = useState(false);
  const [brief, setBrief] = useState("");
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState<LiveStats | null>(null);
  const pack = useMemo(() => loadPack(), []);
  useEffect(() => setReady(true), []);

  const model = useMemo(
    () =>
      buildInsights(
        pack.claims,
        pack.incidents,
        pack.faq,
        pack.units,
        pack.access,
        memory.incidents.map((item) => ({
          id: item.id,
          category: item.category,
          state: item.state,
          lga: item.lga,
          pu: item.pu,
          time: item.time,
          at: item.at,
        })),
        filters,
      ),
    [pack, memory.incidents, filters],
  );

  const totalRecords = pack.claims.length + pack.incidents.length + pack.faq.length + pack.units.length + pack.access.length;
  const states = useMemo(() => [...new Set(pack.incidents.map((row) => row.state))].sort(), [pack.incidents]);
  const querySeries = model.questionsPerDay.map((row) => {
    const [, month, day] = row.date.split("-");
    return { ...row, label: `${Number(month)}/${Number(day)}` };
  });
  const lgas = useMemo(
    () => [...new Set(pack.incidents.filter((row) => !filters.state || row.state === filters.state).map((row) => row.lga))].sort(),
    [pack.incidents, filters.state],
  );

  function downloadCsv() {
    const lines = ["section,key,count", ...rowsToCsv("topic", model.topics), ...rowsToCsv("state", model.byState), ...rowsToCsv("language", model.languages), ...rowsToCsv("incident", model.incidents), ...rowsToCsv("outcome", model.outcomes), ...rowsToCsv("gap", model.gaps)];
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "votevoice-insights.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadPdf() {
    const blob = textPdf([
      "VoteVoice Nigeria weekly counts",
      "Synthetic demo data. Groups under 5 hidden. Not a ruling.",
      `Claims in filter: ${model.claimCount}`,
      `Incident notes in filter: ${model.incidentCount}`,
      ...model.topics.slice(0, 5).map((row) => `Topic ${row.key}: ${row.count}`),
      ...model.rising.map((row) => `Rising ${row.topic}: ${row.growth}%`),
      ...model.gaps.slice(0, 4).map((row) => `Gap ${row.key}: ${row.count}`),
      brief || "No AI brief yet.",
    ]);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "votevoice-brief.pdf";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-serif text-3xl">Insights</h1>
      <p data-read>
        Journalists, observers, voter-education teams and researchers can use these counts to see which rumours are spreading, which states attract incident reports, how many result sheets pass their checks, which languages people use, and which questions still have no answer. Live data comes from real anonymous records. The starter-pack section below uses synthetic data. Nothing here is a result or an official finding.
      </p>
      <LiveInsights onStats={setLive} />
      <CsvAnalyser />
      <h2 className="mt-4 font-serif text-2xl">Starter pack analysis (synthetic)</h2>
      <DemoBanner />
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-sage px-3 py-1 text-sm font-bold">Dataset overview</span>
        <p className="text-sm font-semibold">Total simulated records: {totalRecords.toLocaleString("en-US")} (no personal data)</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Filter label="From" value={filters.from} type="date" onChange={(value) => setFilters({ ...filters, from: value })} />
        <Filter label="To" value={filters.to} type="date" onChange={(value) => setFilters({ ...filters, to: value })} />
        <Select label="State" value={filters.state} options={states} onChange={(value) => setFilters({ ...filters, state: value, lga: "" })} />
        <Select label="LGA" value={filters.lga} options={lgas} onChange={(value) => setFilters({ ...filters, lga: value })} />
        <Select label="Language" value={filters.language} options={["en", "pcm"]} onChange={(value) => setFilters({ ...filters, language: value })} />
        <Select label="Topic" value={filters.topic} options={["disruption", "results", "integrity", "register", "technology", "logistics", "safety", "other"]} onChange={(value) => setFilters({ ...filters, topic: value })} />
      </div>
      {model.rising.length > 0 ? (
        <article className="rounded-card border border-amber bg-amber-bg p-4" role="status">
          <h2 className="font-serif text-xl">Rising rumour</h2>
          {model.rising.map((row) => (
            <p key={row.topic} className="mt-1 text-sm">
              {row.topic} grew {row.growth}% versus the earlier part of this window ({row.prior} to {row.recent}).
            </p>
          ))}
        </article>
      ) : null}
      <div className="card-grid">
      <Panel title="Daily voter queries (synthetic)">
        <p className="mb-3 text-sm leading-relaxed">Aggregated daily volume of synthetic queries and rumour searches.</p>
        {ready && querySeries.length > 0 ? (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={querySeries}>
              <XAxis dataKey="label" tick={{ fontSize: 11 }} label={{ value: "Day (assigned)", position: "insideBottom", offset: -4, fontSize: 12, fontWeight: 700 }} height={40} />
              <YAxis width={44} allowDecimals={false} label={{ value: "Queries", angle: -90, position: "insideLeft", fontSize: 12, fontWeight: 700 }} />
              <Tooltip />
              <Area type="monotone" dataKey="count" name="Queries" stroke="var(--color-green)" fill="var(--color-green)" fillOpacity={0.28} strokeWidth={2} dot={{ r: 4, fill: "var(--color-green)" }} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-muted">Nothing to show for this filter.</p>
        )}
        <p className="mt-2 text-sm italic leading-relaxed text-muted">Synthetic demo data. All timelines and trends are simulated to protect voter privacy and avoid live data tracking. The starter file has no real dates, so these days are assigned.</p>
      </Panel>
      <Panel title="Top topics">
        <ValueBars rows={model.topics.slice(0, 10)} ready={ready} xTitle="Number of claims" yTitle="Topic" note="Counts synthetic rumour claims in the filter, by topic. Groups under 5 are hidden." />
      </Panel>
      <Panel title="Rumours by state">
        <ValueBars rows={model.byState} ready={ready} xTitle="Number of claims" yTitle="State" note="Counts synthetic rumour claims by the state they mention. Groups under 5 are hidden." />
      </Panel>
      <Panel title="Language">
        <ValueBars rows={model.languages} ready={ready} xTitle="Number of claims" yTitle="Language" note="Counts synthetic claims by the language field in the starter file." />
      </Panel>
      <Panel title="Incident notes by state">
        <ValueBars rows={model.incidentsByState} ready={ready} xTitle="Number of reports" yTitle="State" note="Counts synthetic incident reports by state, plus any report saved on this phone." />
        <p className="mt-2 text-sm text-muted">Starter groups under 5 stay hidden. A note saved on this phone is added at once, including a state that was not in the starter list.</p>
      </Panel>
      <Panel title="Incident notes by category">
        <ValueBars rows={model.incidents} ready={ready} xTitle="Number of reports" yTitle="Category" note="Counts synthetic incident reports by category." />
      </Panel>
      <Panel title="Dataset labels, not rulings">
        <ValueBars rows={model.outcomes} ready={ready} xTitle="Number of claims" yTitle="Dataset label" note="Labels written inside the synthetic file, not rulings by this app." />
        <p className="text-sm text-muted">Matches, does not match, misleading, and not sure are labels inside the synthetic file.</p>
      </Panel>
      <Panel title="Hot spots">
        <ul className="text-sm">
          {model.hotspots.map((row) => (
            <li key={row.place}>{row.place}: {row.count}</li>
          ))}
        </ul>
      </Panel>
      <Panel title="Information gaps">
        <p className="text-sm">Starter FAQ rows have questions and empty answers. These topics still need a public answer.</p>
        <ul className="mt-2 text-sm">
          {model.gaps.map((row) => (
            <li key={row.key}>{row.key}: {row.count} unanswered starter questions</li>
          ))}
        </ul>
      </Panel>
      <Panel title="Units marked not step-free">
        <ul className="text-sm">
          {model.accessGapUnits.map((row) => (
            <li key={row.key}>{row.key}: {row.count}</li>
          ))}
        </ul>
      </Panel>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="min-h-11 rounded-full border border-line bg-card px-4 font-semibold" onClick={downloadCsv}>Download CSV</button>
        <button type="button" className="min-h-11 rounded-full border border-line bg-card px-4 font-semibold" onClick={downloadPdf}>Download PDF</button>
        <button
          type="button"
          className="min-h-11 rounded-full bg-green px-4 font-semibold text-on-green"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            const liveLine = live
              ? `\nLIVE COUNTS (${live.source === "database" ? "shared database" : "this device"}): incidents ${live.totals.incidents}, sheets checked ${live.totals.sheets}, rumours checked ${live.totals.rumours}, questions ${live.totals.questions}, unanswered ${live.totals.gaps}. Incident types: ${live.incidentsByType.map((r) => `${r.key} ${r.count}`).join(", ") || "none"}. Rumour topics: ${live.rumourTopics.map((r) => `${r.key} ${r.count}`).join(", ") || "none"}. Sheet outcomes: ${live.sheetOutcomes.map((r) => `${r.key} ${r.count}`).join(", ") || "none"}.`
              : "";
            void briefServer({ data: { numbers: `SYNTHETIC STARTER PACK:\n${insightNumbers(model)}${liveLine}`, company: "" } })
              .then((result) => setBrief(result.ok ? result.text : "The brief could not be written. Use the charts."))
              .catch(() => setBrief("AI-generated summary, review before use. The server was unavailable."))
              .finally(() => setBusy(false));
          }}
        >
          {busy ? "…" : "Write weekly brief"}
        </button>
      </div>
      {brief ? (
        <article className="rounded-card border border-line bg-card p-4">
          <h2 className="font-serif text-xl">AI-generated summary, review before use</h2>
          <p className="mt-2 whitespace-pre-wrap leading-relaxed">{brief}</p>
        </article>
      ) : null}
    </div>
  );
}

function rowsToCsv(section: string, rows: { key: string; count: number }[]) {
  return rows.map((row) => `${section},${row.key},${row.count}`);
}

function Filter({ label, value, onChange, type }: { label: string; value: string; onChange: (value: string) => void; type: string }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label}
      <input className={inputClass} type={type} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label}
      <select className={inputClass} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-card p-4">
      <h2 className="font-serif text-xl">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
