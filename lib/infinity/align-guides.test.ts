import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { snapBoundsToGuides } from "@/lib/infinity/align-guides";

describe("align-guides", () => {
  it("snaps left edges together", () => {
    const result = snapBoundsToGuides(
      { left: 102, top: 10, width: 40, height: 40 },
      [{ left: 100, top: 80, width: 50, height: 20 }],
      6,
    );
    assert.equal(result.left, 100);
    assert.ok(result.guides.some((g) => g.axis === "x" && g.value === 100));
  });

  it("snaps centers vertically", () => {
    const result = snapBoundsToGuides(
      { left: 0, top: 48, width: 40, height: 40 },
      [{ left: 100, top: 0, width: 40, height: 100 }],
      6,
    );
    assert.equal(result.top, 30);
    assert.ok(result.guides.some((g) => g.axis === "y" && g.value === 50));
  });

  it("does not snap when far", () => {
    const result = snapBoundsToGuides(
      { left: 0, top: 0, width: 20, height: 20 },
      [{ left: 200, top: 200, width: 20, height: 20 }],
      6,
    );
    assert.equal(result.left, 0);
    assert.equal(result.top, 0);
    assert.equal(result.guides.length, 0);
  });
});
