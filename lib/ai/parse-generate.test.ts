import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseGenerateResponse } from "./parse-generate";

describe("parseGenerateResponse", () => {
  it("parses upstream generate payload", () => {
    const result = parseGenerateResponse(
      {
        style: "s_base",
        brand: "@deckva",
        language: "en",
        out_dir: "/tmp/out",
        slides: ["/tmp/out/slide-01.png", "/tmp/out/slide-02.png"],
        content: {
          meta: { title: "Café menu" },
          slides: [
            { mode: "A", heading: "Hello", about: "World", imageUrl: null },
          ],
        },
      },
      "fallback topic",
    );

    assert.equal(result.title, "Café menu");
    assert.equal(result.style, "s_base");
    assert.equal(result.slidePaths.length, 2);
    assert.equal(result.slidesContent[0]?.heading, "Hello");
  });

  it("falls back to topic when title is missing", () => {
    const result = parseGenerateResponse(
      { style: "s_base", language: "ru", slides: [], content: { slides: [] } },
      "My topic",
    );
    assert.equal(result.title, "My topic");
  });
});
