import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  clearViewportCull,
  cullOffscreenObjects,
  isObjectInViewportForMath,
} from "./viewport-cull";

type FakeObject = {
  visible: boolean;
  __viewportCulled?: boolean;
  isOnScreen: () => boolean;
};

function fakeCanvas(objects: FakeObject[]) {
  return {
    getActiveObjects: () => [] as FakeObject[],
    getObjects: () => objects,
  };
}

describe("viewport-cull", () => {
  it("hides offscreen objects and restores them", () => {
    const a: FakeObject = { visible: true, isOnScreen: () => false };
    const b: FakeObject = { visible: true, isOnScreen: () => true };
    const canvas = fakeCanvas([a, b]);

    const changed = cullOffscreenObjects(canvas as never);
    assert.equal(changed, 1);
    assert.equal(a.visible, false);
    assert.equal(a.__viewportCulled, true);
    assert.equal(b.visible, true);

    const cleared = clearViewportCull(canvas as never);
    assert.equal(cleared, 1);
    assert.equal(a.visible, true);
    assert.equal(a.__viewportCulled, undefined);
  });

  it("keeps active selection visible", () => {
    const active: FakeObject = { visible: true, isOnScreen: () => false };
    const canvas = {
      getActiveObjects: () => [active],
      getObjects: () => [active],
    };

    const changed = cullOffscreenObjects(canvas as never);
    assert.equal(changed, 0);
    assert.equal(active.visible, true);
  });

  it("skips culled objects for math", () => {
    const culled: FakeObject = {
      visible: false,
      __viewportCulled: true,
      isOnScreen: () => false,
    };
    const onScreen: FakeObject = {
      visible: true,
      isOnScreen: () => true,
    };
    assert.equal(isObjectInViewportForMath(culled as never), false);
    assert.equal(isObjectInViewportForMath(onScreen as never), true);
  });
});
