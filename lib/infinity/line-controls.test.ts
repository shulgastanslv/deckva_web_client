import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Line } from "fabric";

import {
  applyLineControls,
  createLinePointControls,
  isLineLike,
  LINE_SELECT_COLOR,
} from "@/lib/infinity/line-controls";

describe("line-controls", () => {
  it("exposes start, mid and end circular controls", () => {
    const controls = createLinePointControls();
    assert.deepEqual(Object.keys(controls).sort(), ["end", "mid", "start"]);
  });

  it("applies Miro-like chrome to a line", () => {
    const line = applyLineControls(
      new Line([0, 0, 100, 80], { stroke: "#171717", strokeWidth: 2 }),
      "line",
    );
    assert.equal(isLineLike(line), true);
    assert.equal(line.hasBorders, false);
    assert.equal(line.cornerStyle, "circle");
    assert.equal(line.cornerColor, "#ffffff");
    assert.equal(line.cornerStrokeColor, LINE_SELECT_COLOR);
    assert.deepEqual(Object.keys(line.controls).sort(), [
      "end",
      "mid",
      "start",
    ]);
  });

  it("marks arrows with infinityKind", () => {
    const arrow = applyLineControls(
      new Line([0, 0, 120, 40], { stroke: "#171717", strokeWidth: 2 }),
      "arrow",
    );
    assert.equal(
      (arrow as Line & { infinityKind?: string }).infinityKind,
      "arrow",
    );
  });
});
