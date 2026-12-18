import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  matchingObjectsAcrossSlides,
  shouldCopyTextAcrossSlides,
  slideRoleKey,
} from "@/lib/infinity/apply-across-slides";

describe("slideRoleKey", () => {
  it("uses infinityLayerRole when present", () => {
    assert.equal(
      slideRoleKey({
        type: "textbox",
        infinityLayerRole: "heading",
        name: "heading",
      } as never),
      "heading",
    );
  });

  it("treats frames as the shared frame role", () => {
    assert.equal(
      slideRoleKey({ type: "rect", infinityKind: "frame" } as never),
      "frame",
    );
  });

  it("falls back to the object name", () => {
    assert.equal(
      slideRoleKey({ type: "textbox", name: "brand" } as never),
      "brand",
    );
    assert.equal(
      slideRoleKey({ type: "rect", name: "accent-bar" } as never),
      "accent-bar",
    );
  });
});

describe("shouldCopyTextAcrossSlides", () => {
  it("copies brand text and keeps unique slide copy", () => {
    assert.equal(shouldCopyTextAcrossSlides("brand"), true);
    assert.equal(shouldCopyTextAcrossSlides("heading"), false);
    assert.equal(shouldCopyTextAcrossSlides("page"), false);
  });
});

describe("matchingObjectsAcrossSlides", () => {
  it("matches the same-order heading on other frames", () => {
    const a = {
      type: "textbox",
      infinityLayerRole: "heading",
      infinityFrameId: "f1",
    };
    const b = {
      type: "textbox",
      infinityLayerRole: "heading",
      infinityFrameId: "f2",
    };
    const brand = {
      type: "textbox",
      infinityLayerRole: "brand",
      infinityFrameId: "f2",
    };
    assert.deepEqual(
      matchingObjectsAcrossSlides([a, b, brand] as never, a as never),
      [b],
    );
  });
});
