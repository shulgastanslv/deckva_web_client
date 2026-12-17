import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatLibraryDate, formatLibrarySize } from "./library-format";

describe("formatLibrarySize", () => {
  it("returns dash for missing values", () => {
    assert.equal(formatLibrarySize(null), "—");
    assert.equal(formatLibrarySize(undefined), "—");
  });

  it("formats bytes / KB / MB", () => {
    assert.equal(formatLibrarySize(512), "512 B");
    assert.equal(formatLibrarySize(349 * 1024), "349 KB");
    assert.equal(formatLibrarySize(5.74 * 1024 * 1024), "5.74 MB");
  });
});

describe("formatLibraryDate", () => {
  it("uses relative minutes within the hour", () => {
    const now = new Date("2026-03-16T12:00:00.000Z");
    const recent = new Date("2026-03-16T11:45:00.000Z");
    const label = formatLibraryDate(recent.toISOString(), "en-US", now);
    assert.match(label, /15|minute/i);
  });

  it("includes date and time for older edits", () => {
    const now = new Date("2026-03-16T12:00:00.000Z");
    const older = new Date("2026-03-12T15:30:00.000Z");
    const label = formatLibraryDate(older.toISOString(), "en-US", now);
    assert.match(label, /Mar/);
    assert.match(label, /12/);
    assert.match(label, /\d{1,2}:\d{2}/);
  });

  it("includes year when outside the current year", () => {
    const now = new Date("2026-03-16T12:00:00.000Z");
    const older = new Date("2025-12-12T12:00:00.000Z");
    const label = formatLibraryDate(older.toISOString(), "en-US", now);
    assert.match(label, /2025/);
    assert.match(label, /\d{1,2}:\d{2}/);
  });
});
