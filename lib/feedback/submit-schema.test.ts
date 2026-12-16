import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { submitFeedbackSchema } from "./submit-schema";

describe("submitFeedbackSchema", () => {
  it("accepts reason only", () => {
    const parsed = submitFeedbackSchema.parse({
      reason: "slow",
      message: "   ",
    });
    assert.equal(parsed.reason, "slow");
    assert.equal(parsed.message, "");
  });

  it("accepts message only", () => {
    const parsed = submitFeedbackSchema.parse({
      reason: null,
      message: "  Missing export  ",
    });
    assert.equal(parsed.reason, null);
    assert.equal(parsed.message, "Missing export");
  });

  it("rejects empty payload", () => {
    assert.equal(
      submitFeedbackSchema.safeParse({ reason: null, message: "  " }).success,
      false,
    );
  });
});
