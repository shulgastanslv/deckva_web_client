import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { extractCanvasPreviewUrls } from "./canvas-preview";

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
});
