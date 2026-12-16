import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isNativeSystemFont, normalizeFontFamily } from "./google-fonts";

describe("isNativeSystemFont", () => {
  it("skips OS faces that do not need Google CSS", () => {
    assert.equal(isNativeSystemFont("Arial"), true);
    assert.equal(isNativeSystemFont("Helvetica"), true);
    assert.equal(isNativeSystemFont("system-ui"), true);
  });

  it("loads Inter via Google Fonts for Fabric canvas (next/font hash ≠ Inter)", () => {
    assert.equal(isNativeSystemFont("Inter"), false);
  });
});

describe("normalizeFontFamily", () => {
  it("defaults empty to Inter", () => {
    assert.equal(normalizeFontFamily(null), "Inter");
    assert.equal(normalizeFontFamily(' "Poppins", sans-serif '), "Poppins");
  });
});
