import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  communitySmartSearchWhere,
  matchesCommunitySmartSearch,
  matchesProjectSmartSearch,
  matchesSmartSearch,
} from "./smart-search";

describe("matchesSmartSearch", () => {
  it("matches empty query", () => {
    assert.equal(matchesSmartSearch("", { texts: ["Hello"] }), true);
  });

  it("requires every token", () => {
    assert.equal(
      matchesSmartSearch("hello world", { texts: ["hello there"] }),
      false,
    );
    assert.equal(
      matchesSmartSearch("hello world", { texts: ["hello world pack"] }),
      true,
    );
  });

  it("matches aspect synonyms", () => {
    assert.equal(
      matchesSmartSearch("портрет", { texts: ["Offer"], aspectRatio: "4:5" }),
      true,
    );
    assert.equal(
      matchesSmartSearch("story", { texts: ["Offer"], aspectRatio: "1:1" }),
      false,
    );
  });

  it("matches length buckets", () => {
    assert.equal(
      matchesSmartSearch("short", { texts: ["Tips"], slideCount: 4 }),
      true,
    );
    assert.equal(
      matchesSmartSearch("long", { texts: ["Tips"], slideCount: 4 }),
      false,
    );
  });
});

describe("matchesProjectSmartSearch", () => {
  it("matches title, author, public, and format", () => {
    const project = {
      title: "AARRR funnel",
      authorName: "Stanislav",
      aspectRatio: "4:5",
      slideCount: 7,
      isPublic: true,
    };
    assert.equal(matchesProjectSmartSearch("aarrr", project), true);
    assert.equal(matchesProjectSmartSearch("stanislav", project), true);
    assert.equal(matchesProjectSmartSearch("portrait", project), true);
    assert.equal(matchesProjectSmartSearch("public", project), true);
    assert.equal(matchesProjectSmartSearch("medium", project), true);
    assert.equal(matchesProjectSmartSearch("missing", project), false);
  });
});

describe("matchesCommunitySmartSearch", () => {
  it("matches category", () => {
    assert.equal(
      matchesCommunitySmartSearch("marketing", {
        title: "Growth kit",
        category: "Marketing",
        aspectRatio: "1:1",
        slideCount: 5,
      }),
      true,
    );
  });
});

describe("communitySmartSearchWhere", () => {
  it("builds OR for one token and AND for many", () => {
    const one = communitySmartSearchWhere("marketing");
    assert.ok(one.OR);
    assert.equal(one.AND, undefined);

    const many = communitySmartSearchWhere("marketing portrait");
    assert.ok(many.AND);
    assert.equal(Array.isArray(many.AND) && many.AND.length, 2);
  });
});
