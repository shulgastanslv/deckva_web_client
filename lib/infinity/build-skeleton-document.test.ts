import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildSkeletonDocument } from "./build-skeleton-document";
import { SLIDE_GAP } from "./from-slides";
import { FRAME_W } from "./types";

describe("buildSkeletonDocument", () => {
  it("builds dashed placeholder frames", () => {
    const doc = buildSkeletonDocument(3);
    assert.equal(doc.objects.length, 3);
    assert.equal(doc.objects[0]?.infinitySkeleton, true);
    assert.equal(doc.objects[2]?.left, 2 * (FRAME_W + SLIDE_GAP));
    assert.ok(Array.isArray(doc.objects[0]?.strokeDashArray));
  });

  it("clamps slide count", () => {
    assert.equal(buildSkeletonDocument(0).objects.length, 1);
    assert.equal(buildSkeletonDocument(99).objects.length, 20);
  });
});
