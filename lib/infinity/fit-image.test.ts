import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { scaleToFitBox, stampImageFitTarget } from "./fit-image";

describe("scaleToFitBox", () => {
  it("covers a taller frame", () => {
    // 400×300 photo into 1080×1350 → height-limited cover
    const scale = scaleToFitBox(400, 300, 1080, 1350, "cover");
    assert.ok(Math.abs(scale - 1350 / 300) < 1e-9);
  });

  it("contains inside the frame", () => {
    const scale = scaleToFitBox(400, 300, 1080, 1350, "contain");
    assert.ok(Math.abs(scale - 1080 / 400) < 1e-9);
  });

  it("cover scale is always >= contain scale", () => {
    const cover = scaleToFitBox(800, 600, 1080, 1350, "cover");
    const contain = scaleToFitBox(800, 600, 1080, 1350, "contain");
    assert.ok(cover >= contain);
  });
});

describe("stampImageFitTarget", () => {
  it("keeps target size and drops fake width/height", () => {
    const stamped = stampImageFitTarget(
      {
        type: "image",
        left: 0,
        top: 0,
        width: 1080,
        height: 1350,
        src: "https://example.com/a.jpg",
      },
      { width: 1080, height: 1350 },
    );
    assert.equal(stamped.infinityTargetWidth, 1080);
    assert.equal(stamped.infinityTargetHeight, 1350);
    assert.equal(stamped.width, undefined);
    assert.equal(stamped.height, undefined);
    assert.equal(stamped.src, "https://example.com/a.jpg");
  });

  it("ignores non-images", () => {
    const input = { type: "textbox", width: 100 };
    assert.equal(stampImageFitTarget(input, { width: 1, height: 1 }), input);
  });
});
