import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isTopTemplate, TOP_TEMPLATE_LIKE_THRESHOLD } from "./top-template";

describe("isTopTemplate", () => {
  it("requires more than the threshold", () => {
    assert.equal(TOP_TEMPLATE_LIKE_THRESHOLD, 10);
    assert.equal(isTopTemplate(10), false);
    assert.equal(isTopTemplate(11), true);
  });
});
