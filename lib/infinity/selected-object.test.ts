import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  selectedObjectHint,
  withSelectedObjectPrompt,
  type SelectedCanvasObject,
} from "./selected-object";
import { selectedObjectActions } from "../studio/selected-object-actions";

const heading: SelectedCanvasObject = {
  kind: "text",
  id: "obj_1",
  role: "heading",
  name: "heading",
  text: "Hello world",
  frameId: "frame_1",
  count: 1,
  frameCount: 0,
  canApplyAcross: true,
  isPublic: false,
  hasBgPhoto: false,
};

describe("selected object helpers", () => {
  it("builds a compact generate hint", () => {
    const hint = selectedObjectHint(heading);
    assert.match(hint, /kind=text/);
    assert.match(hint, /role=heading/);
    assert.match(hint, /Hello world/);
  });

  it("appends the hint to a prompt once", () => {
    const once = withSelectedObjectPrompt("Make it punchier", heading);
    assert.equal(withSelectedObjectPrompt(once, heading), once);
  });

  it("suggests text actions including apply-across", () => {
    assert.deepEqual(selectedObjectActions(heading), [
      "shorter",
      "rewrite",
      "applyAcross",
      "makePublic",
      "makePublicCarousel",
      "delete",
    ]);
  });
});
