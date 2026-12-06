import { useState } from "react";
import { ValueBars } from "@/components/charts";
import { analyseCsv, flaggedCsv, FLAG_TEXT, type CsvAnalysis } from "@/lib/csv-analysis";
import { saveRecord } from "@/lib/local-records";
import syntheticResults from "../../data/synthetic/results_synthetic.csv?raw";

const MAX_BYTES = 5 * 1024 * 1024;
const pct = (value: number | null) => (value == null ? "–" : `${(value * 100).toFixed(1)}%`);

/** Analyse a polling-unit results CSV in the browser. The file is never uploaded. */
export function CsvAnalyser() {
  const [analysis, setAnalysis] = useState<CsvAnalysis | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function run(text: string, label: string) {
    try {
      const result = analyseCsv(text);
      if (result.rows === 0) {
        setError("The file has no data rows.");
        setAnalysis(null);
        return;
      }
      setError("");
      setName(label);
      setAnalysis(result);
      void saveRecord({ kind: "event", event: "csv_analysis", language: "en", topic: "results_csv" });
    } catch {
      setError("This file could not be read as a CSV.");
      setAnalysis(null);
    }
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setError("Please choose a CSV smaller than 5 MB.");
      return;
    }
    run(await file.text(), file.name);
  }

  function download() {
    if (!analysis) return;
    const blob = new Blob([flaggedCsv(analysis)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "votevoice-flagged-rows.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const a = analysis;
  const rules = a?.flagCounts.filter((row) => row.level === "rule").reduce((sum, row) => sum + row.count, 0) ?? 0;

  return (
    <section className="flex flex-col gap-3" aria-labelledby="csv-title">
      <h2 id="csv-title" className="font-serif text-2xl">Analyse a results CSV</h2>
      <p className="leading-relaxed">
        Choose a polling-unit results file (CSV). The app adds up the totals, works out turnout and runs the same consistency checks as the Result Sheet
        Checker on every row. Everything happens on this device: the file is never uploaded.
      </p>
      <p className="text-sm leading-relaxed text-muted">
        Columns it understands: polling unit, state, LGA, registered voters, accredited voters, ballots issued, unused, spoiled, rejected votes, total valid
        votes, and party vote columns such as votes_A. Use public, synthetic or authorised data only.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-green px-4 font-semibold text-on-green">
          Choose a CSV file
          <input className="sr-only" type="file" accept=".csv,text/csv" onChange={(event) => void onFile(event.target.files?.[0])} />
        </label>
        <button
          type="button"
          className="min-h-11 rounded-full border border-green px-4 font-semibold text-green"
          onClick={() => run(syntheticResults, "results_synthetic.csv (AI4Elections synthetic data)")}
        >
          Try the synthetic results file
        </button>
      </div>
      {error ? (
        <p className="text-sm font-semibold text-clay" role="alert">
          {error}
        </p>
      ) : null}
      {a ? (
        <div className="flex flex-col gap-3" aria-live="polite">
          <p className="text-sm font-semibold">
            File: {name}. {a.rows.toLocaleString("en-US")} rows read.
          </p>
          {a.missing.length > 0 ? (
            <p className="rounded-card border border-amber bg-amber-bg p-3 text-sm font-semibold text-amber">
              Not found in this file: {a.missing.join(", ")}. Checks that need these columns were skipped.
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <Stat label="Polling units" value={a.rows.toLocaleString("en-US")} />
            <Stat label="Registered voters" value={a.totals.registered.toLocaleString("en-US")} />
            <Stat label="Accredited voters" value={a.totals.accredited.toLocaleString("en-US")} />
            <Stat label="Turnout (accredited ÷ registered)" value={pct(a.turnout)} />
            <Stat label="Total valid votes" value={a.totals.valid.toLocaleString("en-US")} />
            <Stat label="Rejected votes" value={a.totals.rejected.toLocaleString("en-US")} />
            <Stat label="Rows with any flag" value={a.flaggedRows.length.toLocaleString("en-US")} />
            <Stat label="Rule breaks (strong flags)" value={rules.toLocaleString("en-US")} />
          </div>
          <div className="card-grid">
            <Panel title="Turnout per polling unit">
              <ValueBars
                rows={a.turnoutBands}
                xTitle="Number of polling units"
                yTitle="Turnout band"
                color="var(--color-sky)"
                note="Turnout = accredited voters ÷ registered voters, for each row. “Over 100%” always needs review."
              />
            </Panel>
            <Panel title="Consistency checks flagged">
              <ValueBars
                rows={a.flagCounts.map((row) => ({ key: row.label, count: row.count }))}
                xTitle="Number of polling units"
                yTitle="Check"
                color="var(--color-sun)"
                note="Each row is counted once per check it fails. Strong flags break a rule that must always hold. Other flags can have an innocent reason, such as a typing error."
              />
            </Panel>
            {a.byState.length > 0 ? (
              <Panel title="Turnout by state">
                <ValueBars
                  rows={a.byState.map((row) => ({ key: row.key, count: Math.round(row.turnout * 1000) / 10 }))}
                  xTitle="Turnout (%)"
                  yTitle="State"
                  format={(value) => `${value}%`}
                  note="Accredited ÷ registered, added up over all rows for each state in the file."
                />
              </Panel>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-serif text-xl">Flagged rows</h3>
            {a.flaggedRows.length > 0 ? (
              <button type="button" className="min-h-11 rounded-full border border-line bg-card px-4 font-semibold" onClick={download}>
                Download flagged rows (CSV)
              </button>
            ) : null}
          </div>
          {a.flaggedRows.length === 0 ? (
            <p className="rounded-card border border-green bg-sage p-3 font-semibold text-green">No row was flagged. Every check that could run adds up.</p>
          ) : (
            <div className="overflow-x-auto rounded-card border border-line bg-card">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Rows that need review</caption>
                <thead>
                  <tr className="border-b border-line">
                    <th className="p-2">Line</th>
                    <th className="p-2">Polling unit</th>
                    <th className="p-2">Registered</th>
                    <th className="p-2">Accredited</th>
                    <th className="p-2">Valid</th>
                    <th className="p-2">Rejected</th>
                    <th className="p-2">Why it needs review</th>
                  </tr>
                </thead>
                <tbody>
                  {a.flaggedRows.slice(0, 50).map((row) => (
                    <tr key={row.line} className="border-b border-line align-top">
                      <td className="p-2">{row.line}</td>
                      <td className="p-2">{row.pu}</td>
                      <td className="p-2">{row.registered ?? "–"}</td>
                      <td className="p-2">{row.accredited ?? "–"}</td>
                      <td className="p-2">{row.valid ?? "–"}</td>
                      <td className="p-2">{row.rejected ?? "–"}</td>
                      <td className="p-2">{row.flags.map((flag) => FLAG_TEXT[flag]).join("; ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {a.flaggedRows.length > 50 ? <p className="p-2 text-sm text-muted">Showing the first 50. Download the CSV for all {a.flaggedRows.length}.</p> : null}
            </div>
          )}
          <p className="rounded-card border border-amber bg-amber-bg p-3 text-sm font-semibold leading-relaxed">
            For review only. Flags are not evidence of wrongdoing, and this analysis does not name or rank any winner. Only INEC declares election results.
          </p>
        </div>
      ) : null}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-line bg-card p-3">
      <p className="font-serif text-2xl text-green">{value}</p>
      <p className="text-sm font-semibold leading-snug">{label}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-card p-4">
      <h3 className="font-serif text-xl">{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}
