import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  emptyInfinityDocument,
  isInfinityDocument,
} from "@/lib/infinity/types";
import { parseInfinityDocument } from "@/lib/infinity/serialize";

describe("infinity serialize", () => {
  it("recognizes infinity documents", () => {
    const doc = emptyInfinityDocument();
    assert.equal(isInfinityDocument(doc), true);
    assert.equal(doc.format, "infinity");
    assert.equal(doc.version, 1);
    assert.deepEqual(doc.objects, []);
  });

  it("soft-migrates legacy slide JSON to an empty board", () => {
    const legacy = {
      version: "6.0.0",
      objects: [{ type: "rect" }],
      background: "#fff",
    };
    const parsed = parseInfinityDocument(legacy);
    assert.equal(parsed.format, "infinity");
    assert.deepEqual(parsed.objects, []);
  });

  it("keeps objects from a valid infinity document", () => {
    const parsed = parseInfinityDocument({
      format: "infinity",
      version: 1,
      objects: [{ type: "textbox", text: "hi" }],
      generationHistory: [],
    });
    assert.equal(parsed.objects.length, 1);
    assert.equal((parsed.objects[0] as { text?: string }).text, "hi");
  });
});
