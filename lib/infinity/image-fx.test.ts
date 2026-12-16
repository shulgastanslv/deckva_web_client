import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEFAULT_IMAGE_FX, readImageFx } from "@/lib/infinity/image-fx";

describe("readImageFx", () => {
  it("returns defaults for an empty object", () => {
    assert.deepEqual(readImageFx({} as never), DEFAULT_IMAGE_FX);
  });

  it("clamps out-of-range values", () => {
    const fx = readImageFx({
      infinityImageFx: {
        blur: 200,
        vignette: -10,
        brightness: 999,
        contrast: -999,
        saturation: 50,
        preset: "sepia",
      },
    } as never);
    assert.equal(fx.blur, 100);
    assert.equal(fx.vignette, 0);
    assert.equal(fx.brightness, 100);
    assert.equal(fx.contrast, -100);
    assert.equal(fx.saturation, 50);
    assert.equal(fx.preset, "sepia");
  });

  it("falls back to none for unknown presets", () => {
    const fx = readImageFx({
      infinityImageFx: { preset: "neon" },
    } as never);
    assert.equal(fx.preset, "none");
  });
});
