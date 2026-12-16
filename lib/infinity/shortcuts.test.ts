import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  INFINITY_SHORTCUTS,
  INFINITY_SHORTCUT_GROUPS,
  shortcutsByGroup,
} from "./shortcuts";

describe("infinity shortcuts", () => {
  it("covers every declared group", () => {
    for (const group of INFINITY_SHORTCUT_GROUPS) {
      assert.ok(shortcutsByGroup(group).length > 0);
    }
  });

  it("has unique ids", () => {
    const ids = INFINITY_SHORTCUTS.map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length);
  });

  it("includes pan via space, shift and middle mouse", () => {
    const ids = new Set(INFINITY_SHORTCUTS.map((item) => item.id));
    assert.ok(ids.has("panSpace"));
    assert.ok(ids.has("panShift"));
    assert.ok(ids.has("panMiddle"));
  });
});
