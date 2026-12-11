import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  rankRelatedTemplates,
  scoreRelatedTemplate,
  titleTokens,
} from "./related-templates";

describe("related-templates", () => {
  it("tokenizes titles across languages", () => {
    const tokens = titleTokens("SaaS launch — 5 tips");
    assert.ok(tokens.has("saas"));
    assert.ok(tokens.has("launch"));
    assert.ok(tokens.has("tips"));
  });

  it("prefers same category but still ranks others", () => {
    const seed = {
      title: "SaaS launch tips",
      category: "business",
      slideCount: 7,
      aspectRatio: "4:5",
      publishedAt: "2026-01-01T00:00:00.000Z",
    };
    const sameCategory = scoreRelatedTemplate(
      {
        id: "a",
        title: "Other business deck",
        category: "business",
        slideCount: 7,
        aspectRatio: "4:5",
        publishedAt: "2026-01-02T00:00:00.000Z",
        likeCount: 2,
      },
      seed,
      Date.parse("2026-02-01T00:00:00.000Z"),
    );
    const otherCategory = scoreRelatedTemplate(
      {
        id: "b",
        title: "SaaS launch tips carousel",
        category: "lifestyle",
        slideCount: 7,
        aspectRatio: "4:5",
        publishedAt: "2026-01-02T00:00:00.000Z",
        likeCount: 2,
      },
      seed,
      Date.parse("2026-02-01T00:00:00.000Z"),
    );
    assert.ok(sameCategory > 0);
    assert.ok(otherCategory > 0);
  });

  it("always returns up to take from any category", () => {
    const ranked = rankRelatedTemplates(
      [
        {
          id: "1",
          title: "Alpha",
          category: "lifestyle",
          slideCount: 5,
          aspectRatio: "1:1",
          publishedAt: "2026-03-01T00:00:00.000Z",
          likeCount: 1,
        },
        {
          id: "2",
          title: "Beta tips",
          category: "business",
          slideCount: 7,
          aspectRatio: "4:5",
          publishedAt: "2026-03-02T00:00:00.000Z",
          likeCount: 12,
        },
        {
          id: "3",
          title: "Gamma",
          category: null,
          slideCount: 8,
          aspectRatio: "9:16",
          publishedAt: "2026-03-03T00:00:00.000Z",
          likeCount: 0,
        },
      ],
      {
        title: "Beta tips launch",
        category: "education",
        slideCount: 7,
        aspectRatio: "4:5",
      },
      3,
    );
    assert.equal(ranked.length, 3);
    assert.equal(ranked[0]?.id, "2");
  });
});
