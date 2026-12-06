import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { demoPercent, demoUploads } from "./demo-uploads.ts";
import { PRESIDENTIAL_AT, partsLeft } from "./countdown.ts";
import { firstRound, setShare } from "./winner-rule.ts";

describe("election countdown", () => {
  it("counts exact days to 16 January 2027 in Lagos", () => {
    const now = Date.parse("2026-12-05T00:00:00+01:00");
    assert.equal(partsLeft(now).days, 42);
    assert.equal(partsLeft(now).hours, 0);
    assert.deepEqual(partsLeft(PRESIDENTIAL_AT - 3_600_000), {
      done: false,
      days: 0,
      hours: 1,
      minutes: 0,
      seconds: 0,
    });
    assert.equal(partsLeft(PRESIDENTIAL_AT).done, true);
  });
});

describe("first round rule", () => {
  it("needs the most votes and 25 states", () => {
    assert.deepEqual(firstRound([46, 33, 21], [28, 14, 6]), { kind: "win", leader: 0, states: 28 });
    assert.equal(firstRound([46, 33, 21], [24, 30, 10]).kind, "spread");
    assert.equal(firstRound([40, 40, 20], [30, 30, 4]).kind, "tie");
    assert.equal(firstRound([20, 50, 30], [36, 10, 8]).kind, "spread");
  });

  it("keeps vote shares at 100", () => {
    for (const next of [
      setShare([46, 33, 21], 0, 50),
      setShare([46, 33, 21], 0, 100),
      setShare([46, 33, 21], 1, 0),
    ]) {
      assert.equal(next[0] + next[1] + next[2], 100);
    }
  });
});

describe("demo upload tracker", () => {
  it("uses made-up percentages for every state and the FCT", () => {
    const rows = demoUploads();
    assert.equal(rows.length, 37);
    assert.ok(rows.some((row) => row.state === "FCT"));
    assert.equal(new Set(rows.map((row) => row.state)).size, 37);
    for (const row of rows) {
      assert.equal(row.pct, demoPercent(row.state));
      assert.ok(row.pct >= 18 && row.pct <= 84);
    }
  });
});
