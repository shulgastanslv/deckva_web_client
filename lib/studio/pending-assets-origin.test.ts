import assert from "node:assert/strict";
import { test } from "node:test";

import { pendingAssetsOrigin } from "@/lib/studio/place-pending-assets";
import { FRAME_W, emptyInfinityDocument } from "@/lib/infinity/types";
import { SLIDE_GAP } from "@/lib/infinity/from-slides";

test("pendingAssetsOrigin starts at 0 without frames", () => {
  assert.deepEqual(pendingAssetsOrigin(emptyInfinityDocument()), {
    left: 0,
    top: 0,
  });
});

test("pendingAssetsOrigin sits past the last frame", () => {
  const doc = emptyInfinityDocument();
  doc.objects = [
    {
      infinityKind: "frame",
      name: "frame",
      left: 0,
      width: FRAME_W,
    },
    {
      infinityKind: "frame",
      name: "frame",
      left: FRAME_W + SLIDE_GAP,
      width: FRAME_W,
    },
  ];
  assert.deepEqual(pendingAssetsOrigin(doc), {
    left: FRAME_W + SLIDE_GAP + FRAME_W + SLIDE_GAP,
    top: 0,
  });
});
