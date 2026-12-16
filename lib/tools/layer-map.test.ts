import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mapLayerToCanvas } from "@/lib/tools/layer-map";

describe("mapLayerToCanvas", () => {
  it("scales layer bbox into the target image rect", () => {
    const mapped = mapLayerToCanvas(
      { left: 100, top: 50, width: 200, height: 100 },
      { width: 1000, height: 500 },
      { left: 10, top: 20, width: 500, height: 250 },
    );
    assert.deepEqual(mapped, {
      left: 60,
      top: 45,
      width: 100,
      height: 50,
    });
  });
});
