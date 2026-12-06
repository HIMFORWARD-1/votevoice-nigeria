import { useEffect, useMemo, useState } from "react";
import { ValueBars } from "@/components/charts";
import { insightsServer } from "@/lib/civic.functions";
import { useLocalRecords } from "@/lib/local-records";
import { aggregate, type LiveStats } from "@/lib/records";

/** Live counts from real stored records: the shared database when connected, otherwise this device. */
export function LiveInsights({ onStats }: { onStats?: (stats: LiveStats) => void }) {
  const records = useLocalRecords();
  const local = useMemo(() => aggregate(records, "device"), [records]);
  const [remote, setRemote] = useState<LiveStats | null>(null);
  const [database, setDatabase] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    insightsServer()
      .then((result) => {
        setDatabase(result.database);
        setRemote(result.stats);
      })
      .catch(() => setDatabase(false));
  }, []);

  const stats = remote ?? local;
  useEffect(() => {
    onStats?.(stats);
  }, [stats, onStats]);

  const sourceLine =
    stats.source === "database"
      ? "Source: the shared anonymous database (last 90 days, all users). Practice and sample entries are left out."
      : database
        ? "The shared database could not be reached, so these are the records saved on this device."
        : "Source: records saved on this device. When the shared database is connected, this panel shows everyone's anonymous counts.";

  return (
    <section className="flex flex-col gap-3" aria-labelledby="live-title">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="live-title" className="font-serif text-2xl">Live data</h2>
        <span className={`rounded-full px-3 py-1 text-sm font-bold ${stats.source === "database" ? "bg-green text-on-green" : "bg-sky-bg text-sky"}`}>
          {stats.source === "database" ? "Shared database" : "This device"}
        </span>
      </div>
      <p className="text-sm leading-relaxed">{sourceLine}</p>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
        <Stat label="Incident reports" value={stats.totals.incidents} />
        <Stat label="Result sheets checked" value={stats.totals.sheets} />
        <Stat label="Rumours checked" value={stats.totals.rumours} />
        <Stat label="Questions asked" value={stats.totals.questions} />
        <Stat label="Questions with no saved answer" value={stats.totals.gaps} />
      </div>
      <div className="card-grid">
        <Panel title="Incident reports by type">
          <ValueBars
            rows={stats.incidentsByType}
            ready={ready}
            xTitle="Number of reports"
            yTitle="Type"
            note="Counts each saved incident report once, by the type the reporter chose. Unverified citizen reports, not official findings."
          />
        </Panel>
        <Panel title="Incident reports by state">
          <ValueBars
            rows={stats.incidentsByState}
            ready={ready}
            xTitle="Number of reports"
            yTitle="State"
            note="Counts reports by the state chosen. States with fewer than 5 reports are added together, so no one can be singled out."
          />
        </Panel>
        <Panel title="Rumour checks by topic">
          <ValueBars
            rows={stats.rumourTopics}
            ready={ready}
            xTitle="Number of checks"
            yTitle="Topic"
            color="var(--color-sky)"
            note="Each rumour check is counted once under a topic worked out from its words. The message itself is never stored."
          />
        </Panel>
        <Panel title="Rumour check outcomes">
          <ValueBars
            rows={stats.rumourVerdicts}
            ready={ready}
            xTitle="Number of checks"
            yTitle="Outcome"
            color="var(--color-sky)"
            note="“results claim” means the message said a result was out or someone had won. Those are always marked not verified, because only INEC declares results."
          />
        </Panel>
        <Panel title="Result sheet checks: passed or flagged">
          <ValueBars
            rows={stats.sheetOutcomes}
            ready={ready}
            xTitle="Number of sheets"
            yTitle="Outcome"
            color="var(--color-sun)"
            note="A sheet counts as “All checks pass” when every arithmetic check adds up and nothing was marked. Sample sheets are not counted."
          />
        </Panel>
        <Panel title="Which checks were flagged">
          <ValueBars
            rows={stats.sheetFlags}
            ready={ready}
            xTitle="Number of sheets"
            yTitle="Check"
            color="var(--color-sun)"
            note="One sheet can have more than one flag. A flag means “look again”, not proof of wrongdoing."
          />
        </Panel>
        <Panel title="Languages used">
          <ValueBars
            rows={stats.languages}
            ready={ready}
            xTitle="Questions and rumour checks"
            yTitle="Language"
            note="Counts questions and rumour checks by the language chosen in the app."
          />
        </Panel>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-card border border-line bg-card p-3">
      <p className="font-serif text-3xl text-green">{value.toLocaleString("en-US")}</p>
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
