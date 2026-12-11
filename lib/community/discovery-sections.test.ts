import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { CommunityProjectListItem } from "@/actions/community";
import {
  buildCommunityDiscovery,
  pickRandomCategories,
  topTemplates,
} from "./discovery-sections";

function item(
  partial: Partial<CommunityProjectListItem> & Pick<CommunityProjectListItem, "id" | "title">,
): CommunityProjectListItem {
  return {
    aspectRatio: "4:5",
    thumbnail: null,
    category: null,
    publishedAt: null,
    communityUpdatedAt: null,
    slideCount: 5,
    authorName: "A",
    authorImage: null,
    authorIsAdmin: false,
    updatedByName: "A",
    communityStatus: "APPROVED",
    isOwner: false,
    likeCount: 0,
    liked: false,
    bookmarked: false,
    ...partial,
  };
}

describe("pickRandomCategories", () => {
  it("returns only categories with enough projects", () => {
    const projects = [
      item({ id: "1", title: "a", category: "AI", likeCount: 1 }),
      item({ id: "2", title: "b", category: "AI", likeCount: 2 }),
      item({ id: "3", title: "c", category: "Design", likeCount: 1 }),
      item({ id: "4", title: "d", category: "Design", likeCount: 3 }),
      item({ id: "5", title: "e", category: "Food", likeCount: 1 }),
    ];
    const picked = pickRandomCategories(projects, 3, () => 0);
    assert.deepEqual(picked.sort(), ["AI", "Design"]);
  });
});

describe("topTemplates", () => {
  it("lists top-badge templates first, then fills by likes", () => {
    const projects = [
      item({ id: "1", title: "low", likeCount: 2 }),
      item({ id: "2", title: "top-a", likeCount: 12 }),
      item({ id: "3", title: "top-b", likeCount: 20 }),
      item({ id: "4", title: "top-c", likeCount: 15 }),
    ];
    const tops = topTemplates(projects, 2);
    assert.deepEqual(
      tops.map((p) => p.id),
      ["3", "4"],
    );
  });
});

describe("buildCommunityDiscovery", () => {
  it("orders category shelves, then tops, then more for you", () => {
    const projects = [
      item({ id: "a1", title: "a1", category: "AI", likeCount: 12 }),
      item({ id: "a2", title: "a2", category: "AI", likeCount: 3 }),
      item({ id: "d1", title: "d1", category: "Design", likeCount: 14 }),
      item({ id: "d2", title: "d2", category: "Design", likeCount: 2 }),
      item({ id: "x1", title: "x1", category: "Food", likeCount: 1 }),
      item({ id: "x2", title: "x2", category: "Food", likeCount: 0 }),
    ];
    const shelves = buildCommunityDiscovery(
      projects,
      ["AI", "Design"],
      () => 0,
    );
    assert.equal(shelves[0]?.kind, "category");
    assert.equal(shelves[0]?.title, "AI");
    assert.equal(shelves[1]?.kind, "category");
    assert.equal(shelves[1]?.title, "Design");
    assert.equal(shelves[2]?.kind, "tops");
    assert.equal(shelves[3]?.kind, "forYou");
  });
});
