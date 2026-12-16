import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  infinityDocumentFromFabricExport,
  infinityDocumentFromSlides,
  SLIDE_GAP,
} from "./from-slides";
import { FRAME_W } from "./types";

describe("infinityDocumentFromSlides", () => {
  it("offsets each slide and wraps with named frames", () => {
    const doc = infinityDocumentFromSlides([
      {
        canvasJSON: {
          slideLabel: "Frame 1",
          objects: [{ type: "textbox", left: 10, top: 20, text: "A", name: "Heading" }],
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
    assert.equal(frames[0]?.name, "Frame 1");
    assert.equal(frames[1]?.name, "Frame 2");
    assert.equal(frames[1]?.left, FRAME_W + SLIDE_GAP);

    const texts = doc.objects.filter((o) => o.type === "textbox");
    assert.equal(texts[0]?.left, 10);
    assert.equal(texts[0]?.name, "Heading");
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

  it("folds full-bleed image into frame bg and skips solid backgrounds", () => {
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
              infinityLayerRole: "image",
            },
            { type: "textbox", left: 80, top: 120, text: "Hi" },
          ],
        },
      ],
    });
    assert.ok(doc);
    const frame = doc!.objects.find((o) => o.infinityKind === "frame");
    assert.equal(frame?.fill, "#111111");
    assert.equal(frame?.infinityFrameBgSrc, "https://example.com/a.jpg");
    assert.equal(doc!.objects.filter((o) => o.type === "image").length, 0);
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
