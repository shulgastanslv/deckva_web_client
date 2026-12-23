import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ChatCommandKind } from "@/lib/studio/chat-commands";
import {
  clipPipelineSlidesCount,
  clipPipelineStyleName,
  clipPipelineTopic,
  sanitizePipelineFields,
} from "@/lib/studio/generation-pipeline";
import { pipelineTopicWithSkill } from "@/lib/studio/skill-facts";

describe("pipeline payload limits", () => {
  it("clips long skill topics to the analyze schema", () => {
    const topic = pipelineTopicWithSkill("запуск продукта", {
      id: "skill-long",
      kind: ChatCommandKind.Personal,
      title: "Long skill",
      slash: "long",
      promptTemplate: "A".repeat(2100),
    });
    assert.equal(topic.length, 2000);
    assert.equal(clipPipelineTopic(`  ${"b".repeat(2004)}  `).length, 2000);
  });

  it("drops empty style names and clamps slides", () => {
    assert.equal(clipPipelineStyleName("  "), null);
    assert.equal(clipPipelineStyleName("s_faq"), "s_faq");
    assert.equal(clipPipelineSlidesCount(0), 1);
    assert.equal(clipPipelineSlidesCount(99), 20);
  });

  it("sanitizes generate payloads before zod", () => {
    const next = sanitizePipelineFields({
      topic: `  ${"тема ".repeat(500)}`,
      title: "  Заголовок  ",
      styleName: "   ",
      slidesCount: 0,
      userContent: "  ответ  ",
    });
    assert.equal(typeof next.topic, "string");
    if (typeof next.topic === "string") {
      assert.equal(next.topic.length <= 2000, true);
    }
    assert.equal(next.title, "Заголовок");
    assert.equal(next.styleName, null);
    assert.equal(next.slidesCount, 1);
    assert.equal(next.userContent, "ответ");
  });
});
