import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { clearFrameBackgroundImage, type FrameBgMeta } from "./frame-bg";

describe("clearFrameBackgroundImage", () => {
  it("restores solid fill and drops bg src", () => {
    const frame = {
      infinityFrameBgSrc: "https://cdn.example/a.jpg",
      infinityFrameBgColor: "#112233",
      fill: "pattern",
      set(key: string, value: unknown) {
        (this as Record<string, unknown>)[key] = value;
      },
    } as unknown as FrameBgMeta & {
      set: (key: string, value: unknown) => void;
    };

    clearFrameBackgroundImage(frame);

    assert.equal(frame.infinityFrameBgSrc, undefined);
    assert.equal(frame.fill, "#112233");
    assert.equal(frame.infinityFrameBgColor, "#112233");
  });
});
