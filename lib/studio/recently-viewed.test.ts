import assert from "node:assert/strict";
import { afterEach, before, describe, it } from "node:test";

import { LocalStorageKey } from "@/lib/keys";

import {
  listRecentlyViewedIds,
  markCanvasViewed,
  recentRankMap,
} from "./recently-viewed";

const KEY = LocalStorageKey.recentlyViewedCanvases;

before(() => {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: globalThis,
  });
});

afterEach(() => {
  globalThis.localStorage.removeItem(KEY);
});

describe("recently-viewed", () => {
  it("records opens with most recent first", () => {
    markCanvasViewed("a");
    markCanvasViewed("b");
    markCanvasViewed("a");
    assert.deepEqual(listRecentlyViewedIds(), ["a", "b"]);
    assert.equal(recentRankMap().get("a"), 0);
    assert.equal(recentRankMap().get("b"), 1);
  });
});
