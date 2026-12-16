import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  normalizeStyleKey,
  titleCaseStyleLabel,
} from "@/lib/studio/ai-style-label";

describe("ai-style-label", () => {
  it("normalizes slugs", () => {
    assert.equal(normalizeStyleKey("s_absurd_qa"), "absurd_qa");
    assert.equal(normalizeStyleKey("Advice Parody"), "advice_parody");
    assert.equal(normalizeStyleKey("aesthetic"), "aesthetic");
  });

  it("title-cases with acronyms", () => {
    assert.equal(titleCaseStyleLabel("s_absurd_qa"), "Absurd QA");
    assert.equal(titleCaseStyleLabel("advice_parody"), "Advice Parody");
    assert.equal(titleCaseStyleLabel("appreviews"), "Appreviews");
    assert.equal(titleCaseStyleLabel("assoc_cards"), "Assoc Cards");
  });
});
