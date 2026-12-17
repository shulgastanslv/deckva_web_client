import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  formatBriefAnswer,
  normalizeBriefAnswers,
  rulesFromAnswers,
} from "@/lib/ai/chat-rules";

describe("normalizeBriefAnswers", () => {
  it("trims, drops empties, and caps at 12", () => {
    const many = Array.from({ length: 15 }, (_, i) => ` a${i} `);
    assert.deepEqual(normalizeBriefAnswers(["  ", "tone", "  length  "]), [
      "tone",
      "length",
    ]);
    assert.equal(normalizeBriefAnswers(many).length, 12);
    assert.equal(normalizeBriefAnswers(many)[0], "a0");
  });

  it("does not invent rules from model questions", () => {
    const answers = ["для рилс"];
    const modelQuestions = ["Какой тон?", "Сколько слайдов?"];
    assert.deepEqual(rulesFromAnswers(answers), ["для рилс"]);
    assert.notDeepEqual(
      rulesFromAnswers(answers),
      [...answers, ...modelQuestions],
    );
  });
});

describe("formatBriefAnswer", () => {
  it("prefixes field= when field is known", () => {
    assert.equal(formatBriefAnswer("tone", "спокойный"), "tone=спокойный");
    assert.equal(formatBriefAnswer(null, "6"), "6");
  });
});
