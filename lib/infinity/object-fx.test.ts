import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DEFAULT_OBJECT_FX,
  readObjectFx,
  supportsObjectFx,
} from "@/lib/infinity/object-fx";

describe("supportsObjectFx", () => {
  it("accepts frames, figures and images", () => {
    assert.equal(
      supportsObjectFx({ type: "image", infinityKind: undefined } as never),
      true,
    );
    assert.equal(
      supportsObjectFx({ type: "rect", infinityKind: "frame", name: "frame" } as never),
      true,
    );
    assert.equal(supportsObjectFx({ type: "ellipse" } as never), true);
    assert.equal(supportsObjectFx({ type: "textbox" } as never), false);
  });
});

describe("readObjectFx", () => {
  it("reads stored FX the same way as images", () => {
    assert.deepEqual(readObjectFx({} as never), DEFAULT_OBJECT_FX);
    assert.equal(
      readObjectFx({
        infinityImageFx: { preset: "sepia", blur: 20 },
      } as never).preset,
      "sepia",
    );
  });
});
