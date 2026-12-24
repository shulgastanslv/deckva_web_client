import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  createGenerationWait,
  GenerationTimeoutError,
} from "@/lib/ai/generation-timeout";

describe("generation deadline", () => {
  it("allows a result just before five minutes", async (t) => {
    t.mock.timers.enable({ apis: ["Date", "setTimeout"] });
    const wait = createGenerationWait("expired");
    t.mock.timers.tick(299_999);
    assert.equal(await wait(Promise.resolve("ready")), "ready");
  });

  it("does not restart the five minutes when video polling begins", async (t) => {
    t.mock.timers.enable({ apis: ["Date", "setTimeout"] });
    const wait = createGenerationWait("expired");
    t.mock.timers.tick(290_000);
    await wait(Promise.resolve("queued"));
    const poll = wait(new Promise<never>(() => {}));
    t.mock.timers.tick(10_000);
    await assert.rejects(poll, GenerationTimeoutError);
  });

  it("rejects a late result even when timers were suspended", async (t) => {
    t.mock.timers.enable({ apis: ["Date", "setTimeout"], now: 0 });
    const wait = createGenerationWait("expired");
    const result = wait(Promise.resolve("late"));
    t.mock.timers.setTime(300_001);
    await assert.rejects(result, GenerationTimeoutError);
  });
});
