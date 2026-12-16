import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildGenerationDocument,
  draftCanvasTitle,
} from "./build-generation-document";
import { FRAME_H, FRAME_W } from "./types";

describe("buildGenerationDocument", () => {
  it("lays out clipped frames with stamped images", () => {
    const doc = buildGenerationDocument({
      images: [
        { src: "data:image/png;base64,aaa" },
        { src: "data:image/png;base64,bbb" },
      ],
    });

    assert.equal(doc.format, "infinity");
    assert.equal(doc.objects.length, 4);
    const frames = doc.objects.filter((o) => o.infinityKind === "frame");
    const images = doc.objects.filter((o) => o.type === "image");
    assert.equal(frames.length, 2);
    assert.equal(images.length, 2);
    assert.equal(frames[0]?.left, 0);
    assert.equal(frames[1]?.left, FRAME_W + 80);
    assert.equal(frames[0]?.width, FRAME_W);
    assert.equal(frames[0]?.height, FRAME_H);
    assert.equal(images[0]?.infinityFrameId, frames[0]?.infinityObjectId);
    assert.equal(images[0]?.infinityTargetWidth, FRAME_W);
    assert.equal(images[0]?.src, "data:image/png;base64,aaa");
  });

  it("stores generation history when provided", () => {
    const doc = buildGenerationDocument({
      images: [{ src: "data:image/png;base64,aaa" }],
      historyItem: {
        id: "run-1",
        topic: "coffee menu",
        style: "s_base",
        language: "ru",
        brand: null,
        createdAt: "2026-01-01T00:00:00.000Z",
        frameCount: 1,
        previewUrls: ["data:image/png;base64,aaa"],
      },
    });
    assert.equal(doc.generationHistory?.length, 1);
    assert.equal(doc.generationHistory?.[0]?.topic, "coffee menu");
  });
});

describe("draftCanvasTitle", () => {
  it("trims and truncates long topics", () => {
    assert.equal(draftCanvasTitle("  hello  ", "fallback"), "hello");
    assert.equal(draftCanvasTitle("", "fallback"), "fallback");
    const long = "x".repeat(80);
    const title = draftCanvasTitle(long, "fallback");
    assert.ok(title.length <= 64);
    assert.ok(title.endsWith("…"));
  });
});
