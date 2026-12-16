import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Rect } from "fabric";

import { translateFrameChildren } from "./frame-move";

describe("translateFrameChildren", () => {
  it("moves children with matching infinityFrameId", () => {
    const frame = new Rect({ left: 100, top: 50, width: 1080, height: 1350 });
    (frame as Rect & { infinityKind?: string; infinityObjectId?: string }).infinityKind =
      "frame";
    (frame as Rect & { infinityObjectId?: string }).infinityObjectId = "gen_frame_1";

    const child = new Rect({ left: 140, top: 90, width: 200, height: 40 });
    (child as Rect & { infinityFrameId?: string }).infinityFrameId = "gen_frame_1";

    const other = new Rect({ left: 10, top: 10, width: 20, height: 20 });
    (other as Rect & { infinityFrameId?: string }).infinityFrameId = "gen_frame_2";

    translateFrameChildren([frame, child, other], "gen_frame_1", 25, -10);

    assert.equal(child.left, 165);
    assert.equal(child.top, 80);
    assert.equal(other.left, 10);
    assert.equal(other.top, 10);
    assert.equal(frame.left, 100);
  });

  it("no-ops on empty delta", () => {
    const child = new Rect({ left: 10, top: 20, width: 5, height: 5 });
    (child as Rect & { infinityFrameId?: string }).infinityFrameId = "f1";
    translateFrameChildren([child], "f1", 0, 0);
    assert.equal(child.left, 10);
    assert.equal(child.top, 20);
  });
});
