import type { ChatSessionDto } from "@/actions/chat";
import type { AiStyleInfo } from "@/actions/generate-canvas";
import type { ThinkingStatus, ThinkingStep } from "@/components/thinking-trace";
import { type ChatCommand } from "@/lib/studio/chat-commands";
import type { LocalChatMessage } from "@/lib/studio/chat-message";
import { topicSeed } from "@/lib/studio/chat-message";
import {
  findChipTheme,
  localizeChipTheme,
} from "@/lib/studio/style-chip-themes";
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
  return list.filter((s) => s.title.toLowerCase().includes(q));
}

export function filterGenerationStyles(
  styles: AiStyleInfo[],
  stylesQuery: string,
  localizeStyle: (name: string, label?: string | null) => string,
  localizeStyleHint: (name: string, fallback: string | null) => string | null,
) {
  const q = stylesQuery.trim().toLowerCase();
  if (!q) return styles;
  return styles.filter((item) => {
    const name = item.name.toLowerCase();
    const label = localizeStyle(item.name).toLowerCase();
    const hint = (localizeStyleHint(item.name, item.description) ?? "").toLowerCase();
    const description = (item.description ?? "").toLowerCase();
    return (
      name.includes(q) ||
      label.includes(q) ||
      hint.includes(q) ||
      description.includes(q)
    );
  });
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

export function composePanelPrompt(
  raw: string,
  activeCommand: ChatCommand | null,
  styleName: string | null,
  themeId: string | null,
  language: "ru" | "en" | "be",
) {
  const text = raw.trim();
  const template = activeCommand?.promptTemplate?.trim();
  const withTemplate = !template
    ? text
    : !text
      ? template
      : `${template}\n\n${text}`;
  const theme = findChipTheme(styleName, themeId);
  if (!theme) return withTemplate;
  return `${withTemplate}\n\n${localizeChipTheme(theme, language, "prompt")}`;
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
