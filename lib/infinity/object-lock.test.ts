import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Rect } from "fabric";

import {
  applyObjectLock,
  hydrateObjectLocks,
  isObjectLocked,
} from "@/lib/infinity/object-lock";

describe("object-lock", () => {
  it("locks movement, scale and rotation", () => {
    const obj = new Rect({ width: 40, height: 40 });
    applyObjectLock(obj, true);
    assert.equal(isObjectLocked(obj), true);
    assert.equal(obj.lockMovementX, true);
    assert.equal(obj.lockScalingX, true);
    assert.equal(obj.lockRotation, true);
    assert.equal(obj.hasControls, false);
  });

  it("unlocks and restores controls", () => {
    const obj = new Rect({ width: 40, height: 40 });
    applyObjectLock(obj, true);
    applyObjectLock(obj, false);
    assert.equal(isObjectLocked(obj), false);
    assert.equal(obj.lockMovementX, false);
    assert.equal(obj.hasControls, true);
  });

  it("hydrates locked objects from infinityLocked", () => {
    const locked = new Rect({ width: 10, height: 10 });
    (locked as Rect & { infinityLocked?: boolean }).infinityLocked = true;
    const free = new Rect({ width: 10, height: 10 });
    hydrateObjectLocks([locked, free]);
    assert.equal(locked.lockMovementX, true);
    assert.equal(free.lockMovementX, false);
  });
});
