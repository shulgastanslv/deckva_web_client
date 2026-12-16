import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  infinityDocumentFromFabricExport,
  infinityDocumentFromSlides,
  SLIDE_GAP,
} from "./from-slides";
import { FRAME_W } from "./types";

describe("infinityDocumentFromSlides", () => {
  it("offsets each slide and wraps with frames", () => {
    const doc = infinityDocumentFromSlides([
      {
        canvasJSON: {
          objects: [{ type: "textbox", left: 10, top: 20, text: "A" }],
        },
      },
      {
        canvasJSON: {
          objects: [{ type: "textbox", left: 5, top: 8, text: "B" }],
        },
      },
    ]);

    const frames = doc.objects.filter((o) => o.infinityKind === "frame");
    assert.equal(frames.length, 2);
    assert.equal(frames[1]?.left, FRAME_W + SLIDE_GAP);

    const texts = doc.objects.filter((o) => o.type === "textbox");
    assert.equal(texts[0]?.left, 10);
    assert.equal(texts[1]?.left, FRAME_W + SLIDE_GAP + 5);
  });
});

describe("infinityDocumentFromFabricExport", () => {
  it("reads deckva_ai fabric.json shape", () => {
    const doc = infinityDocumentFromFabricExport({
      meta: { title: "x" },
      slides: [
        { objects: [{ type: "rect", left: 0, top: 0, width: 10, height: 10 }] },
        { objects: [{ type: "rect", left: 0, top: 0, width: 10, height: 10 }] },
      ],
    });
    assert.ok(doc);
    assert.equal(doc!.objects.filter((o) => o.infinityKind === "frame").length, 2);
  });

  it("stamps image fit targets and skips full-bleed backgrounds", () => {
    const doc = infinityDocumentFromFabricExport({
      slides: [
        {
          objects: [
            {
              type: "rect",
              left: 0,
              top: 0,
              width: 1080,
              height: 1350,
              fill: "#111111",
              selectable: false,
            },
            {
              type: "image",
              left: 0,
              top: 0,
              width: 1080,
              height: 1350,
              src: "https://example.com/a.jpg",
            },
            { type: "textbox", left: 80, top: 120, text: "Hi" },
          ],
        },
      ],
    });
    assert.ok(doc);
    const frame = doc!.objects.find((o) => o.infinityKind === "frame");
    assert.equal(frame?.fill, "#111111");
    const images = doc!.objects.filter((o) => o.type === "image");
    assert.equal(images.length, 1);
    assert.equal(images[0]?.infinityTargetWidth, 1080);
    assert.equal(images[0]?.infinityTargetHeight, 1350);
    assert.equal(images[0]?.width, undefined);
    assert.equal(
      doc!.objects.filter((o) => o.selectable === false).length,
      0,
    );
  });

  it("returns null for empty payload", () => {
    assert.equal(infinityDocumentFromFabricExport(null), null);
    assert.equal(infinityDocumentFromFabricExport({ slides: [] }), null);
  });
});
