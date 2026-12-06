import { test } from "node:test";
import assert from "node:assert/strict";
import { aggregate, mergeSmallGroups, rumourTopic, sanitizeRecord, type StoredRecord } from "./records.ts";
import { resultsClaim } from "./results-claim.ts";

test("incident records keep only category, state, LGA and hour", () => {
  const clean = sanitizeRecord({
    kind: "incident",
    category: "vote_buying",
    state: "Lagos",
    lga: "Ikeja 08031234567 <script>",
    hour: 9,
    has_photo: 1,
    name: "Ada Obi",
    phone: "08031234567",
    vin: "90F5B1234567890123",
    lat: 6.6018,
    description: "secret text",
  });
  assert.deepEqual(clean, { kind: "incident", category: "vote_buying", state: "Lagos", lga: "Ikeja script", hour: 9, has_photo: true, is_sample: false });
});

test("invalid incidents are rejected", () => {
  assert.equal(sanitizeRecord({ kind: "incident", category: "vote_buying", state: "Atlantis" }), null);
  assert.equal(sanitizeRecord({ kind: "incident", category: "made_up", state: "Lagos" }), null);
  assert.equal(sanitizeRecord({ kind: "unknown" }), null);
  assert.equal(sanitizeRecord(null), null);
});

test("sheet records keep figures only and clamp bad numbers", () => {
  const clean = sanitizeRecord({ kind: "sheet", registered: 450, accredited: -3, valid: "abc", flags: ["parties", "parties", "evil"], photo_details: "x", party_names: ["A"] });
  assert.ok(clean && clean.kind === "sheet");
  assert.equal(clean.registered, 450);
  assert.equal(clean.accredited, null);
  assert.equal(clean.valid, null);
  assert.deepEqual(clean.flags, ["parties"]);
  assert.equal(clean.photo_details, "not_provided");
  assert.equal("party_names" in clean, false);
});

test("rumour records never carry the message text", () => {
  const clean = sanitizeRecord({ kind: "rumour", topic: "pvc_register", verdict: "misleading", language: "pcm", text: "forwarded message" });
  assert.deepEqual(clean, { kind: "rumour", topic: "pvc_register", verdict: "misleading", language: "pcm", unofficial_link: false });
});

test("rumour topics and results claims", () => {
  assert.equal(rumourTopic("Final result is out, Party X has won"), "results");
  assert.equal(rumourTopic("PVC collection has ended"), "pvc_register");
  assert.equal(resultsClaim("Final result is out, Party X has won the election"), true);
  assert.equal(resultsClaim("Candidate Y has been declared winner"), true);
  assert.equal(resultsClaim("Where do I collect my PVC?"), false);
});

test("aggregate skips samples and merges small state groups", () => {
  const at = "2027-01-16T10:00:00Z";
  const rows: StoredRecord[] = [
    ...Array.from({ length: 6 }, () => ({ at, kind: "incident" as const, category: "violence" as const, state: "Kano", lga: "", hour: 10, has_photo: false, is_sample: false })),
    { at, kind: "incident", category: "violence", state: "Oyo", lga: "", hour: 10, has_photo: false, is_sample: false },
    { at, kind: "incident", category: "violence", state: "Oyo", lga: "", hour: 10, has_photo: false, is_sample: true },
  ];
  const stats = aggregate(rows);
  assert.equal(stats.totals.incidents, 7);
  assert.deepEqual(stats.incidentsByState, [{ key: "Kano", count: 6 }, { key: "Other states (under 5 each)", count: 1 }]);
  const merged = mergeSmallGroups([{ key: "Kano", count: 6 }, { key: "Oyo", count: 1 }, { key: "Edo", count: 2 }]);
  assert.deepEqual(merged, [{ key: "Kano", count: 6 }, { key: "Other states (under 5 each)", count: 3 }]);
});
