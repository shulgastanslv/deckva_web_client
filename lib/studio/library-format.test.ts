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
  it("uses weekday within the last week", () => {
    const now = new Date("2026-03-16T12:00:00.000Z");
    const monday = new Date("2026-03-16T08:00:00.000Z");
    const label = formatLibraryDate(monday.toISOString(), "en-US", now);
    assert.match(label, /Monday|Monday/i);
  });

  it("uses short month outside the week", () => {
    const now = new Date("2026-03-16T12:00:00.000Z");
    const older = new Date("2025-12-12T12:00:00.000Z");
    const label = formatLibraryDate(older.toISOString(), "en-US", now);
    assert.match(label, /Dec/);
  });
});
