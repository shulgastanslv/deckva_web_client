import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildSkeletonDocument } from "./build-skeleton-document";
import { SLIDE_GAP } from "./from-slides";
import {
  maxFrameRight,
  mergeGeneratedFrames,
  remapGeneratedFrameIds,
  replaceGeneratedFrames,
} from "./merge-generated-frames";
import { emptyInfinityDocument, FRAME_W } from "./types";

describe("remapGeneratedFrameIds", () => {
  it("assigns unique frame ids and retargets children", () => {
    let n = 0;
    const remapped = remapGeneratedFrameIds(
      [
        {
          infinityKind: "frame",
          infinityObjectId: "gen_frame_1",
          left: 0,
        },
        {
          type: "textbox",
          infinityFrameId: "gen_frame_1",
          left: 10,
        },
        {
          infinityKind: "frame",
          infinityObjectId: "gen_frame_2",
          left: FRAME_W + SLIDE_GAP,
        },
        {
          type: "textbox",
          infinityFrameId: "gen_frame_2",
          left: FRAME_W + SLIDE_GAP + 10,
        },
      ],
      () => `unique_${++n}`,
    );

    assert.equal(remapped[0]?.infinityObjectId, "unique_1");
    assert.equal(remapped[1]?.infinityFrameId, "unique_1");
    assert.equal(remapped[2]?.infinityObjectId, "unique_2");
    assert.equal(remapped[3]?.infinityFrameId, "unique_2");
  });
});

describe("mergeGeneratedFrames", () => {
  it("appends after existing frames and remaps colliding ids", () => {
    const existing = {
      ...emptyInfinityDocument(),
      objects: [
        {
          infinityKind: "frame",
          infinityObjectId: "gen_frame_1",
          name: "frame",
          left: 0,
          width: FRAME_W,
          scaleX: 1,
        },
        {
          type: "textbox",
          infinityFrameId: "gen_frame_1",
          left: 12,
          text: "old",
        },
      ],
      generationHistory: [
        {
          id: "h1",
          topic: "old",
          style: "s_base",
          language: "en",
          brand: null,
          createdAt: "2026-01-01T00:00:00.000Z",
          frameCount: 1,
          previewUrls: [],
        },
      ],
    };

    const generated = {
      ...emptyInfinityDocument(),
      objects: [
        {
          infinityKind: "frame",
          infinityObjectId: "gen_frame_1",
          name: "frame",
          left: 0,
          width: FRAME_W,
          scaleX: 1,
        },
        {
          type: "textbox",
          infinityFrameId: "gen_frame_1",
          left: 8,
          text: "new",
        },
      ],
      generationHistory: [
        {
          id: "h2",
          topic: "new",
          style: "s_quiz",
          language: "en",
          brand: null,
          createdAt: "2026-01-02T00:00:00.000Z",
          frameCount: 1,
          previewUrls: [],
        },
      ],
    };

    let n = 0;
    const merged = mergeGeneratedFrames(
      existing,
      generated,
      () => `batch_${++n}`,
    );

    const frames = merged.objects.filter((o) => o.infinityKind === "frame");
    assert.equal(frames.length, 2);
    assert.equal(frames[0]?.infinityObjectId, "gen_frame_1");
    assert.equal(frames[1]?.infinityObjectId, "batch_1");
    assert.equal(
      frames[1]?.left,
      FRAME_W + SLIDE_GAP,
    );

    const texts = merged.objects.filter((o) => o.type === "textbox");
    assert.equal(texts[0]?.infinityFrameId, "gen_frame_1");
    assert.equal(texts[1]?.infinityFrameId, "batch_1");
    assert.equal(texts[1]?.left, FRAME_W + SLIDE_GAP + 8);

    assert.equal(merged.generationHistory?.[0]?.id, "h2");
    assert.equal(merged.generationHistory?.[1]?.id, "h1");
  });

  it("drops skeletons before appending", () => {
    const existing = buildSkeletonDocument(3);
    const generated = {
      ...emptyInfinityDocument(),
      objects: [
        {
          infinityKind: "frame",
          infinityObjectId: "gen_frame_1",
          name: "frame",
          left: 0,
          width: FRAME_W,
        },
      ],
    };

    const merged = mergeGeneratedFrames(
      existing,
      generated,
      () => "only",
    );
    assert.equal(merged.objects.length, 1);
    assert.equal(merged.objects[0]?.infinityObjectId, "only");
    assert.equal(merged.objects[0]?.left, 0);
  });
});

describe("replaceGeneratedFrames", () => {
  it("replaces the last carousel in place instead of appending", () => {
    const existing = {
      ...emptyInfinityDocument(),
      objects: [
        {
          infinityKind: "frame",
          infinityObjectId: "old_1",
          infinityGenerationId: "h1",
          name: "frame",
          left: 0,
          width: FRAME_W,
        },
        {
          type: "textbox",
          infinityFrameId: "old_1",
          infinityGenerationId: "h1",
          left: 12,
          text: "old",
        },
      ],
      generationHistory: [
        {
          id: "h1",
          topic: "old",
          style: "s_base",
          language: "en",
          brand: null,
          createdAt: "2026-01-01T00:00:00.000Z",
          frameCount: 1,
          previewUrls: [],
        },
      ],
    };
    const generated = {
      ...emptyInfinityDocument(),
      objects: [
        {
          infinityKind: "frame",
          infinityObjectId: "gen_frame_1",
          name: "frame",
          left: 0,
          width: FRAME_W,
        },
        {
          type: "textbox",
          infinityFrameId: "gen_frame_1",
          left: 8,
          text: "new",
        },
      ],
      generationHistory: [
        {
          id: "h2",
          topic: "new",
          style: "s_quiz",
          language: "en",
          brand: null,
          createdAt: "2026-01-02T00:00:00.000Z",
          frameCount: 1,
          previewUrls: [],
        },
      ],
    };

    const replaced = replaceGeneratedFrames(existing, generated, () => "fresh");
    const frames = replaced.objects.filter((o) => o.infinityKind === "frame");
    assert.equal(frames.length, 1);
    assert.equal(frames[0]?.infinityObjectId, "fresh");
    assert.equal(frames[0]?.left, 0);
    const texts = replaced.objects.filter((o) => o.type === "textbox");
    assert.equal(texts.length, 1);
    assert.equal(texts[0]?.text, "new");
    assert.equal(replaced.generationHistory?.[0]?.id, "h2");
  });
});

describe("maxFrameRight", () => {
  it("accounts for scaleX", () => {
    assert.equal(
      maxFrameRight([
        {
          infinityKind: "frame",
          left: 100,
          width: 200,
          scaleX: 2,
        },
      ]),
      500,
    );
  });
});
