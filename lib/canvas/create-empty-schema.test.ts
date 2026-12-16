import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createEmptyCanvasSchema } from "./create-empty-schema";

describe("createEmptyCanvasSchema", () => {
  it("accepts title + privacy", () => {
    const parsed = createEmptyCanvasSchema.parse({
      title: "  My board  ",
      isPublic: false,
    });
    assert.equal(parsed.title, "My board");
    assert.equal(parsed.isPublic, false);
  });

  it("rejects empty title", () => {
    assert.equal(
      createEmptyCanvasSchema.safeParse({ title: "   ", isPublic: true }).success,
      false,
    );
  });
});
