import type { ChatSessionDto } from "@/actions/chat";
import type { ThinkingStatus, ThinkingStep } from "@/components/thinking-trace";
import { stripSelectedObjectHint } from "@/lib/infinity/selected-object";
import type { LocalChatMessage } from "@/lib/studio/chat-message";
import { topicSeed } from "@/lib/studio/chat-message";
import {
  ChatMessageKind,
  ChatMessageRole,
} from "@/lib/studio/chat-types";

export function filterGenerationSessions(
  sessions: ChatSessionDto[],
  historyQuery: string,
  fallbackTitle: string,
) {
  const q = historyQuery.trim().toLowerCase();
  const list = [...sessions].sort((a, b) =>
    (a.title.trim() || fallbackTitle).localeCompare(
      b.title.trim() || fallbackTitle,
      undefined,
      { sensitivity: "base" },
    ),
  );
  if (!q) return list;
  return list.filter((s) =>
    stripSelectedObjectHint(s.title).toLowerCase().includes(q),
  );
}

export function generationAnswers(
  base: string[],
  slidesCount: number,
  brand: string | null,
) {
  const cleaned = base.filter(
    (item) => !/^(slides[_-]?count|brand)\s*=/i.test(item.trim()),
  );
  const params = [
    `slides_count=${slidesCount}`,
    `brand=${brand?.trim() || "none"}`,
  ];
  return [...cleaned.slice(-(12 - params.length)), ...params];
}

export function endTraceSteps(
  prev: ThinkingStep[],
  status: ThinkingStatus,
): ThinkingStep[] {
  return prev.map((step, i) =>
    i === prev.length - 1
      ? {
          ...step,
          status:
            status === "cancelled"
              ? "error"
              : status === "error"
                ? "error"
                : "done",
        }
      : { ...step, status: "done" },
  );
}

export function lastUserPrompt(
  from: LocalChatMessage | undefined,
  chatMessages: LocalChatMessage[],
) {
  if (from?.role === ChatMessageRole.User && from.content.trim()) {
    return from.content;
  }
  if (from?.topic?.trim()) return from.topic;
  return topicSeed("", chatMessages, "");
}

export function hasGeneratedOutput(chatMessages: LocalChatMessage[]) {
  return chatMessages.some(
    (m) =>
      m.role === ChatMessageRole.Generation ||
      m.kind === ChatMessageKind.Finish ||
      m.kind === ChatMessageKind.Media,
  );
}

export function isOutputtingTrace(
  traceStatus: ThinkingStatus,
  traceSteps: ThinkingStep[],
  generateLabel: string,
) {
  return (
    traceStatus === "running" &&
    traceSteps.some(
      (step) =>
        step.status === "running" && step.label === generateLabel,
    )
  );
}
