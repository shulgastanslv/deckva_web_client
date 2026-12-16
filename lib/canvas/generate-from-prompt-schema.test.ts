import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  analyzeChatTopicSchema,
  finishGenerateCanvasSchema,
  generateFromPromptSchema,
} from "./generate-from-prompt-schema";

describe("generateFromPromptSchema", () => {
  it("accepts title + topic and applies defaults", () => {
    const parsed = generateFromPromptSchema.parse({
      topic: "  Warm café menu poster  ",
      title: " Café ",
    });
    assert.equal(parsed.topic, "Warm café menu poster");
    assert.equal(parsed.title, "Café");
    assert.equal(parsed.language, "ru");
    assert.equal(parsed.slidesCount, 6);
    assert.equal(parsed.isPublic, false);
    assert.equal(parsed.styleName, undefined);
  });

  it("rejects short topics", () => {
    assert.equal(
      generateFromPromptSchema.safeParse({ topic: "a", title: "x" }).success,
      false,
    );
  });
});

describe("finishGenerateCanvasSchema", () => {
  it("requires canvasId + topic", () => {
    const parsed = finishGenerateCanvasSchema.parse({
      canvasId: "c1",
      topic: "hello world",
      slidesCount: 8,
      styleName: "s_base",
    });
    assert.equal(parsed.canvasId, "c1");
    assert.equal(parsed.slidesCount, 8);
    assert.equal(parsed.styleName, "s_base");
  });
});

describe("analyzeChatTopicSchema", () => {
  it("keeps topic for AI and optional userContent for the bubble", () => {
    const parsed = analyzeChatTopicSchema.parse({
      canvasId: "c1",
      sessionId: "s1",
      topic: "carousel about coffee",
      userContent: "warm tone, short captions",
      clarifyingAnswer: true,
      answers: ["warm tone"],
    });
    assert.equal(parsed.topic, "carousel about coffee");
    assert.equal(parsed.userContent, "warm tone, short captions");
    assert.equal(parsed.clarifyingAnswer, true);
  });
});
