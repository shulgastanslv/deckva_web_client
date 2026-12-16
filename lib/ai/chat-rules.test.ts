import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { rulesFromAnswers } from "@/lib/ai/chat-rules";

describe("rulesFromAnswers", () => {
  it("trims, drops empties, and caps at 12", () => {
    const many = Array.from({ length: 15 }, (_, i) => ` a${i} `);
    assert.deepEqual(rulesFromAnswers(["  ", "tone", "  length  "]), [
      "tone",
      "length",
    ]);
    assert.equal(rulesFromAnswers(many).length, 12);
    assert.equal(rulesFromAnswers(many)[0], "a0");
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
