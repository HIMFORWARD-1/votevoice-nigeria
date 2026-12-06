import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyseCsv, flaggedCsv, parseCsv } from "./csv-analysis.ts";

test("parseCsv handles quotes, commas and CRLF", () => {
  const table = parseCsv('a,b,c\r\n1,"two, three","say ""hi"""\r\n\r\n4,5,6\n');
  assert.deepEqual(table.headers, ["a", "b", "c"]);
  assert.deepEqual(table.rows, [
    ["1", "two, three", 'say "hi"'],
    ["4", "5", "6"],
  ]);
});

test("a consistent row has no flags and totals add up", () => {
  const csv = "pu_id,state,registered_voters,accredited_voters,votes_A,votes_B,rejected_votes\nPU-1,Lagos,500,300,150,140,10\n";
  const result = analyseCsv(csv);
  assert.equal(result.rows, 1);
  assert.equal(result.flaggedRows.length, 0);
  assert.deepEqual(result.totals, { registered: 500, accredited: 300, valid: 290, rejected: 10, cast: 300 });
  assert.equal(result.turnout, 0.6);
});

test("each consistency rule is flagged", () => {
  const csv = [
    "pu_id,registered_voters,accredited_voters,votes_A,votes_B,rejected_votes,total_valid_votes",
    "OVER-REG,100,120,50,60,10,110", // accredited > registered
    "OVER-VOTE,500,100,80,40,5,120", // cast 125 > accredited 100
    "SUM,500,200,100,50,10,160", // parties 150 != valid 160
    "ROUND,900,410,200,200,10,400",
    "DUP,900,410,200,200,10,400", // same figures as the row above
    "BAD,500,,10,10,0,20",
  ].join("\n");
  const result = analyseCsv(csv);
  const flags = Object.fromEntries(result.results.map((row) => [row.pu, row.flags]));
  assert.ok(flags["OVER-REG"]!.includes("accredGtReg"));
  assert.ok(flags["OVER-VOTE"]!.includes("overVote"));
  assert.ok(flags["SUM"]!.includes("partySum"));
  assert.ok(flags["ROUND"]!.includes("roundNumbers"));
  assert.ok(flags["DUP"]!.includes("duplicate"));
  assert.ok(flags["BAD"]!.includes("badNumber"));
  assert.match(flaggedCsv(result), /^line,polling_unit/);
});

test("issued = used + unused is checked when the columns exist", () => {
  const csv = "pu,registered,accredited,issued,unused,spoiled,rejected,valid\nA,400,200,250,53,2,5,190\nB,400,200,250,40,2,5,190\n";
  const result = analyseCsv(csv);
  assert.deepEqual(result.results[0]!.flags, ["castMismatch"]);
  assert.ok(result.results[1]!.flags.includes("issuedSum"));
});

test("missing columns are reported, not guessed", () => {
  const result = analyseCsv("name,notes\nx,y\n");
  assert.ok(result.missing.includes("registered voters"));
  assert.ok(result.missing.includes("accredited voters"));
});

test("finds the injected anomalies in the AI4Elections synthetic results", () => {
  const csv = readFileSync(new URL("../../data/synthetic/results_synthetic.csv", import.meta.url), "utf8");
  const labels = parseCsv(readFileSync(new URL("../../data/synthetic/anomaly_labels_HELD_OUT.csv", import.meta.url), "utf8"));
  const truth = new Map(labels.rows.map((row) => [row[0], row[1]]));
  const result = analyseCsv(csv);
  assert.equal(result.rows, 900);
  let tp = 0;
  let fp = 0;
  let fn = 0;
  for (const row of result.results) {
    const anomalous = (truth.get(row.pu) ?? "none") !== "none";
    const flagged = row.flags.length > 0;
    if (anomalous && flagged) tp++;
    else if (!anomalous && flagged) fp++;
    else if (anomalous && !flagged) fn++;
  }
  const recall = tp / (tp + fn);
  const precision = tp / (tp + fp);
  console.log(`synthetic anomalies: tp=${tp} fp=${fp} fn=${fn} precision=${precision.toFixed(3)} recall=${recall.toFixed(3)}`);
  assert.ok(recall >= 0.6, `recall ${recall}`);
  assert.ok(precision >= 0.8, `precision ${precision}`);
});
