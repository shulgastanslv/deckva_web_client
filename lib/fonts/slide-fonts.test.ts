import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { collectSlideFontFamilies } from "./slide-fonts";
import type { FabricCanvasJSON } from "@/lib/types";

describe("collectSlideFontFamilies", () => {
  it("walks nested groups and returns unique families", () => {
    const slide = {
      version: "6.0.0",
      objects: [
        { type: "textbox", fontFamily: "Inter" },
        {
          type: "group",
          objects: [
            { type: "textbox", fontFamily: "Playfair Display" },
            { type: "textbox", fontFamily: "Inter" },
            { type: "rect" },
          ],
        },
      ],
    } as FabricCanvasJSON;

    const families = collectSlideFontFamilies([slide]).sort();
    assert.deepEqual(families, ["Inter", "Playfair Display"]);
  });
});
