import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildTextPostDocument } from "@/lib/infinity/build-text-post-document";

describe("buildTextPostDocument", () => {
  it("puts generated post copy on the canvas without a frame", () => {
    const doc = buildTextPostDocument({
      text: "Запуск\n\nКороткий текст поста.",
      format: "text",
    });
    const frame = doc.objects.find((obj) => obj.infinityKind === "frame");
    const boxes = doc.objects.filter((obj) => obj.type === "textbox");
    assert.equal(frame, undefined);
    assert.equal(doc.objects.length, 1);
    assert.equal(boxes.length, 1);
    assert.equal(boxes[0]?.text, "Запуск\n\nКороткий текст поста.");
    assert.equal(boxes[0]?.infinityFrameId, undefined);
  });
});
