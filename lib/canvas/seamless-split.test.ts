import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  planSeamlessSlices,
  recommendSeamlessSlideCount,
  slicesMeetTarget,
} from "./seamless-split";

describe("recommendSeamlessSlideCount", () => {
  const target45 = { width: 1080, height: 1350 };

  it("allows many slides on a wide high-res panorama", () => {
    // 10× 1080-wide tiles at 1350 tall fit in 10800×1350.
    const plan = recommendSeamlessSlideCount(
      12_000,
      1350,
      target45,
      "horizontal",
      "panorama",
    );
    assert.equal(plan.canMeetTarget, true);
    assert.ok(plan.maxWithoutUpscale >= 8);
    assert.equal(plan.recommended, plan.maxWithoutUpscale);
    assert.equal(plan.sliderMax, plan.maxWithoutUpscale);
  });

  it("caps slides when the photo is only wide enough for a few tiles", () => {
    // ~3 tiles of 1080 at full 1350 height.
    const plan = recommendSeamlessSlideCount(
      3240,
      1350,
      target45,
      "horizontal",
      "panorama",
    );
    assert.equal(plan.canMeetTarget, true);
    assert.equal(plan.maxWithoutUpscale, 3);
    assert.equal(plan.recommended, 3);
  });

  it("falls back to 2 when the photo is smaller than one slide", () => {
    const plan = recommendSeamlessSlideCount(
      800,
      600,
      target45,
      "horizontal",
      "panorama",
    );
    assert.equal(plan.canMeetTarget, false);
    assert.equal(plan.recommended, 2);
    assert.equal(plan.sliderMax, 10);
  });

  it("respects a tight crop frame", () => {
    const plan = recommendSeamlessSlideCount(
      8000,
      2000,
      target45,
      "horizontal",
      "panorama",
      { x: 0, y: 0, width: 2160, height: 1350 },
    );
    assert.equal(plan.canMeetTarget, true);
    assert.equal(plan.maxWithoutUpscale, 2);
  });
});

describe("slicesMeetTarget", () => {
  it("rejects slices that would upscale into the target", () => {
    const slices = planSeamlessSlices(2000, 1000, 5, {
      width: 1080,
      height: 1350,
    });
    assert.equal(slicesMeetTarget(slices, { width: 1080, height: 1350 }), false);
  });
});
