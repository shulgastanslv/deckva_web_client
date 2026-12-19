import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { FabricObject } from "fabric";

import {
  collapseSelectionToFrames,
  expandSelectionMembers,
} from "./frame-selection";

function frame(id: string) {
  return {
    infinityKind: "frame",
    infinityObjectId: id,
    name: "frame",
  } as unknown as FabricObject;
}

function child(frameId: string) {
  return {
    infinityFrameId: frameId,
  } as unknown as FabricObject;
}

describe("collapseSelectionToFrames", () => {
  it("keeps frames and drops their children", () => {
    const a = frame("a");
    const b = frame("b");
    const text = child("a");
    const collapsed = collapseSelectionToFrames([a, text, b, child("b")]);
    assert.deepEqual(collapsed, [a, b]);
  });

  it("leaves a child-only selection alone", () => {
    const text = child("a");
    assert.deepEqual(collapseSelectionToFrames([text]), [text]);
  });
});

describe("expandSelectionMembers", () => {
  it("adds children of selected frames", () => {
    const a = frame("a");
    const text = child("a");
    const other = child("b");
    const expanded = expandSelectionMembers([a], [a, text, other]);
    assert.equal(expanded.includes(a), true);
    assert.equal(expanded.includes(text), true);
    assert.equal(expanded.includes(other), false);
  });
});
