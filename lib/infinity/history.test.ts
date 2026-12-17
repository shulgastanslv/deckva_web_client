import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { HistoryStack } from "./history";

describe("HistoryStack", () => {
  it("resets and tracks current index", () => {
    const stack = new HistoryStack<string>(10);
    stack.reset("a", 1);
    assert.equal(stack.currentIndex, 0);
    assert.deepEqual(stack.list(), [{ index: 0, at: 1, isCurrent: true }]);
  });

  it("push truncates redo branch", () => {
    const stack = new HistoryStack<string>(10);
    stack.reset("a", 1);
    stack.push("b", 2);
    stack.push("c", 3);
    assert.equal(stack.undo(), "b");
    stack.push("d", 4);
    assert.equal(stack.canRedo, false);
    assert.deepEqual(
      stack.list().map((e) => e.index),
      [0, 1, 2],
    );
    assert.equal(stack.list().at(-1)?.at, 4);
  });

  it("jumpTo restores absolute state", () => {
    const stack = new HistoryStack<string>(10);
    stack.reset("a", 1);
    stack.push("b", 2);
    stack.push("c", 3);
    assert.equal(stack.jumpTo(0), "a");
    assert.equal(stack.currentIndex, 0);
    assert.equal(stack.canRedo, true);
    assert.equal(stack.jumpTo(2), "c");
    assert.equal(stack.canUndo, true);
  });

  it("respects limit by dropping oldest", () => {
    const stack = new HistoryStack<string>(3);
    stack.reset("a", 1);
    stack.push("b", 2);
    stack.push("c", 3);
    stack.push("d", 4);
    assert.equal(stack.size, 3);
    assert.deepEqual(
      stack.list().map((e) => e.at),
      [2, 3, 4],
    );
  });
});
