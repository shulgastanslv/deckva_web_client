import type { GenerationHistoryItem } from "@/lib/infinity/types";
import { chatFallbackSessionId } from "@/lib/keys";

export type InfinityChatSession = {
  id: string;
  title: string;
  updatedAt: string;
  items: GenerationHistoryItem[];
};

export function newChatSessionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return chatFallbackSessionId();
}

export function truncateChatTitle(topic: string, max = 48): string {
  const trimmed = topic.trim().replace(/\s+/g, " ");
  if (!trimmed) return "";
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1)}…`;
}

export function flattenChatSessions(
  sessions: InfinityChatSession[],
): GenerationHistoryItem[] {
  const seen = new Set<string>();
  const items: GenerationHistoryItem[] = [];
  for (const session of sessions) {
    for (const item of session.items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      items.push(item);
    }
  }
  return items;
}

export function seedChatSessions(
  history: GenerationHistoryItem[],
  fallbackTitle: string,
): { sessions: InfinityChatSession[]; activeChatId: string } {
  const id = newChatSessionId();
  const first = history[0];
  const title =
    truncateChatTitle(first?.topic ?? "") || fallbackTitle;
  return {
    sessions: [
      {
        id,
        title,
        updatedAt: first?.createdAt ?? new Date().toISOString(),
        items: [...history],
      },
    ],
    activeChatId: id,
  };
}

export function emptyChatSession(fallbackTitle: string): InfinityChatSession {
  return {
    id: newChatSessionId(),
    title: fallbackTitle,
    updatedAt: new Date().toISOString(),
    items: [],
  };
}
