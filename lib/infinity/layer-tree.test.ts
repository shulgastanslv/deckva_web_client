import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Rect } from "fabric";

import { buildLayerTree } from "./layer-tree";

describe("buildLayerTree", () => {
  it("nests children under frames by infinityFrameId", () => {
    const frame = new Rect({ left: 0, top: 0, width: 100, height: 100 });
    (frame as Rect & { infinityKind?: string; infinityObjectId?: string }).infinityKind =
      "frame";
    (frame as Rect & { infinityObjectId?: string }).infinityObjectId = "gen_frame_1";
    (frame as Rect & { name?: string }).name = "Frame 1";

    const child = new Rect({ left: 10, top: 10, width: 40, height: 20 });
    (child as Rect & { infinityFrameId?: string; name?: string }).infinityFrameId =
      "gen_frame_1";
    (child as Rect & { name?: string }).name = "Heading";

    const orphan = new Rect({ left: 200, top: 0, width: 40, height: 40 });

    const t = (key: string) => key;
    const tree = buildLayerTree([frame, child, orphan], child, t);

    assert.equal(tree.length, 2);
    const frameNode = tree.find((n) => n.kind === "frame");
    assert.ok(frameNode);
    assert.equal(frameNode!.label, "Frame 1");
    assert.equal(frameNode!.children?.length, 1);
    assert.equal(frameNode!.children?.[0]?.label, "Heading");
    assert.equal(frameNode!.children?.[0]?.selected, true);
    assert.ok(tree.some((n) => n.index === 2));
  });

});
