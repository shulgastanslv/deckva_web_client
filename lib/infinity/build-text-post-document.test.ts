import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildTextPostDocument } from "@/lib/infinity/build-text-post-document";

describe("buildTextPostDocument", () => {
  it("puts generated post copy on a 4:5 frame", () => {
    const doc = buildTextPostDocument({
      text: "Запуск\n\nКороткий текст поста.",
      format: "text",
    });
    const frame = doc.objects.find((obj) => obj.infinityKind === "frame");
    const box = doc.objects.find((obj) => obj.type === "textbox");
    assert.equal(frame?.width, 1080);
    assert.equal(frame?.height, 1350);
    assert.equal(box?.text, "Запуск\n\nКороткий текст поста.");
    assert.equal(box?.infinityFrameId, frame?.infinityObjectId);
  });
});
