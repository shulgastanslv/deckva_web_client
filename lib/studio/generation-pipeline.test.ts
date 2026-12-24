import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  clipPipelineSlidesCount,
  clipPipelineStyleName,
  clipPipelineTopic,
  pipelineRequestId,
  sanitizePipelineFields,
} from "@/lib/studio/generation-pipeline";

describe("pipeline payload limits", () => {
  it("deduplicates retries without reusing a different format's result", () => {
    const first = pipelineRequestId("session", "carousel", "launch");
    assert.equal(pipelineRequestId("session", "carousel", "launch"), first);
    assert.notEqual(pipelineRequestId("session", "presentation", "launch"), first);
  });

  it("clips long topics to the analyze schema", () => {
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
