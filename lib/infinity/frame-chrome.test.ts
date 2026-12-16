import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Rect } from "fabric";

import {
  FRAME_SELECTION_BLUE,
  applyFrameChrome,
  hydrateFrameChrome,
  isInfinityFrame,
} from "@/lib/infinity/frame-chrome";

describe("frame-chrome", () => {
  it("detects frames by infinityKind or name", () => {
    const byKind = new Rect({ width: 10, height: 10 });
    (byKind as Rect & { infinityKind?: string }).infinityKind = "frame";
    assert.equal(isInfinityFrame(byKind), true);

    const byName = new Rect({ width: 10, height: 10, name: "frame" });
    assert.equal(isInfinityFrame(byName), true);

    const shape = new Rect({ width: 10, height: 10, name: "rect" });
    assert.equal(isInfinityFrame(shape), false);
  });

  it("applies solid blue selection chrome", () => {
    const frame = new Rect({ width: 100, height: 100, name: "frame" });
    applyFrameChrome(frame);
    assert.equal(frame.borderColor, FRAME_SELECTION_BLUE);
    assert.equal(frame.cornerColor, FRAME_SELECTION_BLUE);
    assert.equal(frame.cornerStrokeColor, FRAME_SELECTION_BLUE);
    assert.equal(frame.transparentCorners, false);
    assert.equal(frame.cornerStyle, "rect");
  });

  it("hydrates only frame objects", () => {
    const frame = new Rect({ width: 10, height: 10, name: "frame" });
    const other = new Rect({ width: 10, height: 10 });
    other.borderColor = "#a3a3a3";
    hydrateFrameChrome([frame, other]);
    assert.equal(frame.borderColor, FRAME_SELECTION_BLUE);
    assert.equal(other.borderColor, "#a3a3a3");
  });
});
