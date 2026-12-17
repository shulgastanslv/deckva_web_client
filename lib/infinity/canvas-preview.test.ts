import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  colorToSvgDataUrl,
  extractCanvasPreviewUrls,
  extractCanvasThumbnailUrl,
} from "./canvas-preview";

describe("extractCanvasPreviewUrls", () => {
  it("prefers generationHistory previewUrls", () => {
    const urls = extractCanvasPreviewUrls({
      format: "infinity",
      version: 1,
      objects: [],
      generationHistory: [
        {
          id: "1",
          previewUrls: [
            "https://cdn.example/a.png",
            "https://cdn.example/b.png",
          ],
        },
      ],
    });
    assert.deepEqual(urls, [
      "https://cdn.example/a.png",
      "https://cdn.example/b.png",
    ]);
  });

  it("falls back to per-frame image srcs", () => {
    const urls = extractCanvasPreviewUrls({
      format: "infinity",
      version: 1,
      objects: [
        {
          infinityKind: "frame",
          infinityObjectId: "gen_frame_1",
          name: "frame",
        },
        {
          type: "image",
          infinityFrameId: "gen_frame_1",
          src: "https://cdn.example/slide1.jpg",
        },
        {
          infinityKind: "frame",
          infinityObjectId: "gen_frame_2",
          name: "frame",
        },
        {
          type: "image",
          infinityFrameId: "gen_frame_2",
          src: "https://cdn.example/slide2.jpg",
        },
      ],
    });
    assert.deepEqual(urls, [
      "https://cdn.example/slide1.jpg",
      "https://cdn.example/slide2.jpg",
    ]);
  });

  it("uses infinityFrameBgSrc for full-bleed slide photos", () => {
    const urls = extractCanvasPreviewUrls({
      format: "infinity",
      version: 1,
      objects: [
        {
          infinityKind: "frame",
          infinityObjectId: "gen_frame_1",
          name: "frame",
          fill: "#112233",
          infinityFrameBgColor: "#112233",
          infinityFrameBgSrc: "https://cdn.example/hero.jpg",
        },
        {
          infinityKind: "frame",
          infinityObjectId: "gen_frame_2",
          name: "frame",
          fill: "#abcdef",
          infinityFrameBgColor: "#abcdef",
        },
      ],
    });
    assert.equal(urls[0], "https://cdn.example/hero.jpg");
    assert.equal(urls[1], colorToSvgDataUrl("#abcdef"));
  });

  it("allows large data URLs only when requested", () => {
    const huge = `data:image/png;base64,${"a".repeat(20_000)}`;
    const doc = {
      format: "infinity",
      version: 1,
      objects: [
        {
          infinityKind: "frame",
          infinityObjectId: "gen_frame_1",
          name: "frame",
          fill: "#ff0000",
          infinityFrameBgSrc: huge,
        },
      ],
    };
    const flightSafe = extractCanvasPreviewUrls(doc);
    assert.equal(flightSafe[0], colorToSvgDataUrl("#ff0000"));
    assert.equal(extractCanvasThumbnailUrl(doc), huge);
  });
});
