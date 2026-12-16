import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseGenerateResponse } from "@/lib/ai/parse-generate";

describe("parseGenerateResponse", () => {
  it("parses deckva_ai /generate payload", () => {
    const parsed = parseGenerateResponse(
      {
        style: "s_base",
        brand: "@deckva",
        language: "ru",
        out_dir: "/tmp/run",
        slides: ["/tmp/slide-01.png"],
        content: {
          meta: { title: "Skincare", brand: "@deckva" },
          slides: [
            {
              mode: "A",
              heading: "Hello",
              about: "World",
              imageUrl: "https://example.com/a.jpg",
            },
          ],
        },
      },
      "skincare tips",
    );

    assert.equal(parsed.style, "s_base");
    assert.equal(parsed.title, "Skincare");
    assert.equal(parsed.brand, "@deckva");
    assert.equal(parsed.slidesContent.length, 1);
    assert.equal(parsed.slidesContent[0]?.heading, "Hello");
    assert.equal(parsed.slidePaths[0], "/tmp/slide-01.png");
  });

  it("falls back title to topic", () => {
    const parsed = parseGenerateResponse(
      {
        style: "s_vibe",
        language: "en",
        slides: [],
        content: { slides: [] },
      },
      "morning routine",
    );
    assert.equal(parsed.title, "morning routine");
    assert.equal(parsed.style, "s_vibe");
  });

  it("throws on empty payload", () => {
    assert.throws(() => parseGenerateResponse(null, "x"), /empty response/);
  });
});
