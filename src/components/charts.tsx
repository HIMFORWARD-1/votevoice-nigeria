import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type ChartRow = { key: string; count: number };

/**
 * Horizontal bar chart with the value printed on each bar, axis titles,
 * and a one-line note under it that says exactly what is counted.
 */
export function ValueBars({
  rows,
  ready = true,
  xTitle,
  yTitle,
  note,
  color = "var(--color-green)",
  format,
}: {
  rows: ChartRow[];
  ready?: boolean;
  xTitle: string;
  yTitle: string;
  note?: string;
  color?: string;
  format?: (value: number) => string;
}) {
  if (!ready || rows.length === 0) {
    return (
      <div>
        <p className="text-sm text-muted">Nothing to show yet.</p>
        {note ? <p className="mt-2 text-sm leading-relaxed text-muted">{note}</p> : null}
      </div>
    );
  }
  const longest = Math.max(...rows.map((row) => row.key.length));
  const width = Math.min(170, Math.max(80, longest * 7));
  return (
    <figure>
      <ResponsiveContainer width="100%" height={Math.max(150, rows.length * 34 + 50)}>
        <BarChart data={rows} layout="vertical" margin={{ left: 4, right: 36, top: 4, bottom: 22 }}>
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fontSize: 11 }}
            label={{ value: xTitle, position: "insideBottom", offset: -12, fontSize: 12, fontWeight: 700 }}
            tickFormatter={format}
          />
          <YAxis
            type="category"
            dataKey="key"
            width={width}
            tick={{ fontSize: 11 }}
            label={{ value: yTitle, angle: -90, position: "insideLeft", fontSize: 12, fontWeight: 700, dx: -2 }}
          />
          <Tooltip formatter={(value: number) => (format ? format(value) : value)} />
          <Bar dataKey="count" name={xTitle} fill={color} radius={6} isAnimationActive={false}>
            <LabelList dataKey="count" position="right" fontSize={12} fontWeight={700} formatter={(value: number) => (format ? format(value) : value)} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      {note ? <figcaption className="mt-1 text-sm leading-relaxed text-muted">{note}</figcaption> : null}
    </figure>
  );
}
