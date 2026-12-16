import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  emptyChatSession,
  flattenChatSessions,
  seedChatSessions,
  truncateChatTitle,
  type InfinityChatSession,
} from "./chat-sessions";
import type { GenerationHistoryItem } from "./types";

function item(id: string, topic: string): GenerationHistoryItem {
  return {
    id,
    topic,
    style: "test",
    language: "en",
    brand: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    slideCount: 1,
    previewUrls: [],
  };
}

describe("chat-sessions", () => {
  it("truncates long titles", () => {
    assert.equal(truncateChatTitle("short"), "short");
    assert.equal(truncateChatTitle("a".repeat(60)).endsWith("…"), true);
  });

  it("seeds a session from history", () => {
    const history = [item("1", "how to create lovart"), item("2", "other")];
    const { sessions, activeChatId } = seedChatSessions(history, "New chat");
    assert.equal(sessions.length, 1);
    assert.equal(sessions[0]?.id, activeChatId);
    assert.equal(sessions[0]?.title, "how to create lovart");
    assert.deepEqual(sessions[0]?.items, history);
  });

  it("flattens sessions without duplicates", () => {
    const a = item("1", "a");
    const b = item("2", "b");
    const sessions: InfinityChatSession[] = [
      { id: "s1", title: "A", updatedAt: a.createdAt, items: [a, b] },
      { id: "s2", title: "B", updatedAt: b.createdAt, items: [b] },
    ];
    assert.deepEqual(
      flattenChatSessions(sessions).map((x) => x.id),
      ["1", "2"],
    );
  });

  it("creates an empty session", () => {
    const session = emptyChatSession("New chat");
    assert.equal(session.title, "New chat");
    assert.deepEqual(session.items, []);
    assert.ok(session.id.length > 0);
  });
});
