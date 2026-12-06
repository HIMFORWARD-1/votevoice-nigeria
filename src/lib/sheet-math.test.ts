import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readPhotoDetails } from "./photo-meta.ts";
import { SAMPLE_SHEET, checkSheet, parseNumberWords } from "./sheet-math.ts";

describe("result sheet sums", () => {
  it("reads English number words used on a sheet", () => {
    assert.equal(parseNumberWords("one hundred and forty"), 140);
    assert.equal(parseNumberWords("sixty-five"), 65);
    assert.equal(parseNumberWords("three hundred and twelve"), 312);
    assert.equal(parseNumberWords("nil"), 0);
    assert.equal(parseNumberWords("no vote"), 0);
    assert.equal(parseNumberWords("two hundred and twenty one"), 221);
    assert.equal(parseNumberWords("ọgọ́rùn"), null);
  });

  it("accepts the made-up sample and flags a broken sum", () => {
    const ok = checkSheet(SAMPLE_SHEET);
    assert.equal(ok.filter((row) => row.id !== "words").every((row) => row.ok), true);
    assert.equal(ok.filter((row) => row.id === "words").every((row) => row.ok), true);
    const broken = checkSheet({ ...SAMPLE_SHEET, valid: "300" });
    assert.equal(broken.find((row) => row.id === "parties")?.ok, false);
    assert.equal(broken.find((row) => row.id === "issued")?.ok, false);
    const words = checkSheet({
      ...SAMPLE_SHEET,
      parties: [{ name: "Party A", figures: "140", words: "one hundred" }],
    });
    assert.equal(words.find((row) => row.id === "words")?.ok, false);
  });
});

describe("photo details", () => {
  it("reads device, time and place from a JPEG, and ignores a photo with none", () => {
    const found = readPhotoDetails(sampleJpeg());
    assert.equal(found.found, true);
    assert.equal(found.device, "VoteVoice Practice");
    assert.equal(found.when, "2026-12-07 09:15:00");
    assert.match(found.where, /6\.5000 N, 3\.2500 E/);
    assert.deepEqual(readPhotoDetails(new Uint8Array([0xff, 0xd8, 0xff, 0xd9])), {
      found: false,
      device: "",
      when: "",
      where: "",
    });
  });
});

function u16(value: number) {
  return new Uint8Array([value & 255, (value >> 8) & 255]);
}
function u32(value: number) {
  return new Uint8Array([value & 255, (value >> 8) & 255, (value >> 16) & 255, (value >> 24) & 255]);
}

function sampleJpeg() {
  const ascii = (value: string) => new TextEncoder().encode(`${value}\0`);
  const make = ascii("VoteVoice");
  const model = ascii("Practice");
  const when = ascii("2026:12:07 09:15:00");
  const tiff: number[] = [];
  const push = (chunk: Uint8Array) => {
    tiff.push(...chunk);
  };
  push(new Uint8Array([0x49, 0x49, 0x2a, 0x00]));
  push(u32(8));
  push(u16(5));
  const entries = tiff.length;
  for (let index = 0; index < 5; index += 1) push(new Uint8Array(12));
  push(u32(0));
  const makeAt = tiff.length;
  push(make);
  const modelAt = tiff.length;
  push(model);
  const whenAt = tiff.length;
  push(when);
  const gpsAt = tiff.length;
  push(u16(4));
  const gpsEntries = tiff.length;
  for (let index = 0; index < 4; index += 1) push(new Uint8Array(12));
  push(u32(0));
  const latAt = tiff.length;
  push(u32(6));
  push(u32(1));
  push(u32(30));
  push(u32(1));
  push(u32(0));
  push(u32(1));
  const lonAt = tiff.length;
  push(u32(3));
  push(u32(1));
  push(u32(15));
  push(u32(1));
  push(u32(0));
  push(u32(1));

  const writeEntry = (at: number, tag: number, type: number, count: number, value: number, inline?: Uint8Array) => {
    const entry = new Uint8Array(12);
    const view = new DataView(entry.buffer);
    view.setUint16(0, tag, true);
    view.setUint16(2, type, true);
    view.setUint32(4, count, true);
    if (inline) entry.set(inline, 8);
    else view.setUint32(8, value, true);
    tiff.splice(at, 12, ...entry);
  };
  writeEntry(entries + 0, 0x010f, 2, make.length, makeAt);
  writeEntry(entries + 12, 0x0110, 2, model.length, modelAt);
  writeEntry(entries + 24, 0x0132, 2, when.length, whenAt);
  writeEntry(entries + 36, 0x8825, 4, 1, gpsAt);
  writeEntry(entries + 48, 0x010e, 2, 1, 0, new Uint8Array([0]));
  writeEntry(gpsEntries + 0, 0x0001, 2, 2, 0, new Uint8Array([0x4e, 0]));
  writeEntry(gpsEntries + 12, 0x0002, 5, 3, latAt);
  writeEntry(gpsEntries + 24, 0x0003, 2, 2, 0, new Uint8Array([0x45, 0]));
  writeEntry(gpsEntries + 36, 0x0004, 5, 3, lonAt);

  const body = new Uint8Array(tiff);
  const app = new Uint8Array(2 + 6 + body.length);
  const view = new DataView(app.buffer);
  view.setUint16(0, app.length, false);
  app.set(new TextEncoder().encode("Exif\0\0"), 2);
  app.set(body, 8);
  const jpeg = new Uint8Array(2 + 2 + app.length + 2);
  jpeg.set([0xff, 0xd8, 0xff, 0xe1], 0);
  jpeg.set(app, 4);
  jpeg.set([0xff, 0xd9], 4 + app.length);
  return jpeg;
}
