import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildSkeletonDocument,
  documentHasOnlySkeletons,
  documentHasSkeletons,
  documentWithoutSkeletons,
  stripSkeletonFrames,
} from "./build-skeleton-document";
import { SLIDE_GAP } from "./from-slides";
import { emptyInfinityDocument, FRAME_W } from "./types";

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

  it("strips skeleton frames", () => {
    const mixed = {
      ...buildSkeletonDocument(2),
      objects: [
        ...buildSkeletonDocument(2).objects,
        {
          type: "rect",
          infinityKind: "frame",
          infinityObjectId: "real",
          left: 0,
        },
      ],
    };
    const cleaned = stripSkeletonFrames(mixed);
    assert.equal(cleaned.objects.length, 1);
    assert.equal(cleaned.objects[0]?.infinityObjectId, "real");
    assert.equal(documentHasOnlySkeletons(buildSkeletonDocument(2)), true);
    assert.equal(documentHasOnlySkeletons(emptyInfinityDocument()), false);
    assert.equal(documentHasSkeletons(mixed), true);
    assert.equal(documentWithoutSkeletons(buildSkeletonDocument(2)).objects.length, 0);
  });
});
