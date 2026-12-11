import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { deriveTemplateTraits } from "./template-traits";

describe("deriveTemplateTraits", () => {
  it("reads palette and font roles from document snapshot", () => {
    const traits = deriveTemplateTraits({
      title: "Rosso",
      category: "Food",
      description: "A culinary-magazine deck in deep lacquer red and warm paper.",
      canvasJSON: {
        version: "6.0.0",
        objects: [],
        snapshot: {
          palette: {
            background: "#2a0a0a",
            text: "#f3e6d4",
            accent: "#e23b2f",
            card: "#f3e6d4",
          },
          textStyles: {
            heading: {
              fontFamily: "Playfair Display",
              fontSize: 80,
              fontWeight: "bold",
              lineHeight: 0.8,
            },
            subtitle: {
              fontFamily: "Inter",
              fontSize: 40,
              fontWeight: "400",
              lineHeight: 0.8,
            },
            body: {
              fontFamily: "Inter",
              fontSize: 28,
              fontWeight: "400",
              lineHeight: 0.8,
            },
          },
          chrome: [],
        },
      },
    });

    assert.deepEqual(traits.palette, ["#2a0a0a", "#f3e6d4", "#e23b2f"]);
    assert.deepEqual(traits.fonts, ["Serif titles", "Sans body"]);
    assert.match(traits.bestFor[0] ?? "", /food/i);
    assert.ok(traits.styles.length > 0);
    assert.ok(traits.styles.includes("Warm and friendly"));
  });

  it("falls back to slide fills when snapshot is missing", () => {
    const traits = deriveTemplateTraits({
      category: "Design",
      canvasJSON: {
        version: "6.0.0",
        objects: [],
        snapshot: null,
      },
      slides: [
        {
          version: "6.0.0",
          background: "#0f172a",
          objects: [
            { type: "rect", fill: "#38bdf8" },
            { type: "textbox", fill: "#f8fafc", text: "Hello" },
          ],
        },
      ],
    });

    assert.ok(traits.palette.length > 0);
    assert.ok(traits.palette.includes("#0f172a"));
    assert.ok(traits.bestFor.length > 0);
  });
});
