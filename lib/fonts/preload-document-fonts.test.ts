import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { collectFontFamiliesFromObjects } from "./preload-document-fonts";

describe("collectFontFamiliesFromObjects", () => {
  it("collects object and per-character style families", () => {
    const families = collectFontFamiliesFromObjects([
      {
        type: "textbox",
        fontFamily: '"Poppins", sans-serif',
        styles: {
          "0": {
            "0": { fontFamily: "Montserrat" },
            "1": { fontWeight: "700" },
          },
        },
      },
      { type: "rect", fill: "#fff" },
      { type: "textbox", fontFamily: "Poppins" },
    ]);

    assert.deepEqual(families.sort(), ["Montserrat", "Poppins"]);
  });

  it("returns empty for missing objects", () => {
    assert.deepEqual(collectFontFamiliesFromObjects(null), []);
    assert.deepEqual(collectFontFamiliesFromObjects(undefined), []);
  });
});
