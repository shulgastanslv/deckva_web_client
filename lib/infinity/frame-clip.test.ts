import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Rect } from "fabric";

import { hydrateFrameClips } from "./frame-clip";

describe("hydrateFrameClips", () => {
  it("clips non-image children to absolute frame bounds", () => {
    const frame = new Rect({
      left: 100,
      top: 50,
      width: 1080,
      height: 1350,
      name: "frame",
    });
    (frame as Rect & { infinityKind?: string; infinityObjectId?: string }).infinityKind =
      "frame";
    (frame as Rect & { infinityObjectId?: string }).infinityObjectId = "gen_frame_1";

    const text = new Rect({
      left: 120,
      top: 80,
      width: 200,
      height: 40,
    });
    (text as Rect & { infinityFrameId?: string }).infinityFrameId = "gen_frame_1";

    hydrateFrameClips([frame, text]);

    const clip = text.clipPath as Rect | undefined;
    assert.ok(clip);
    assert.equal(clip.left, 100);
    assert.equal(clip.top, 50);
    assert.equal(clip.width, 1080);
    assert.equal(clip.height, 1350);
    assert.equal(
      (clip as Rect & { absolutePositioned?: boolean }).absolutePositioned,
      true,
    );
  });

  it("skips objects without a matching frame", () => {
    const orphan = new Rect({ left: 0, top: 0, width: 10, height: 10 });
    (orphan as Rect & { infinityFrameId?: string }).infinityFrameId = "missing";
    hydrateFrameClips([orphan]);
    assert.equal(orphan.clipPath, undefined);
  });
});
