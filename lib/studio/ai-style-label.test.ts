import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  normalizeStyleKey,
  titleCaseStyleLabel,
  toAiStyleName,
} from "@/lib/studio/ai-style-label";

describe("ai-style-label", () => {
  it("normalizes slugs", () => {
    assert.equal(normalizeStyleKey("s_absurd_qa"), "absurd_qa");
    assert.equal(normalizeStyleKey("Advice Parody"), "advice_parody");
    assert.equal(normalizeStyleKey("aesthetic"), "aesthetic");
  });

  it("canonicalizes AI style ids", () => {
    assert.equal(toAiStyleName("quiz"), "s_quiz");
    assert.equal(toAiStyleName("s_quiz"), "s_quiz");
    assert.equal(toAiStyleName("Quiz"), "s_quiz");
    assert.equal(toAiStyleName("FAQ"), "s_faq");
    assert.equal(toAiStyleName("Minimal"), null);
    assert.equal(toAiStyleName("  "), null);
    assert.equal(toAiStyleName(null), null);
  });

  it("title-cases with acronyms", () => {
    assert.equal(titleCaseStyleLabel("s_absurd_qa"), "Absurd QA");
    assert.equal(titleCaseStyleLabel("advice_parody"), "Advice Parody");
    assert.equal(titleCaseStyleLabel("appreviews"), "Appreviews");
    assert.equal(titleCaseStyleLabel("assoc_cards"), "Assoc Cards");
  });
});
