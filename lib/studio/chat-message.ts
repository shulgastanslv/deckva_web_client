import type { ChatMessageDto } from "@/actions/chat";
import type { QuestionAnswer } from "@/components/clarifying-question";
import {
  isLocalAnswerChatMessageId,
  isLocalUserChatMessageId,
} from "@/lib/keys";
import { stripSelectedObjectHint } from "@/lib/infinity/selected-object";
import {
  ChatMessageKind,
  ChatMessageRole,
  isChatMessageKind,
  isMediaKind,
  type ChatMessageKind as ChatMessageKindT,
  type ChatMessageRole as ChatMessageRoleT,
  type MediaKind,
} from "@/lib/studio/chat-types";

export type LocalChatMessage = {
  id: string;
  role: ChatMessageRoleT;
  content: string;
  suggestions?: string[];
  previewUrls?: string[];
  /** Photos the generator found, before slide layout and type. */
  sourceUrls?: string[];
  kind?: ChatMessageKindT;
  answer?: QuestionAnswer | null;
  mediaKind?: MediaKind;
  createdAt?: string;
  styleName?: string;
  topic?: string;
  frameCount?: number;
  groupId?: string;
  readyToGenerate?: boolean;
  format?: string;
};

function takenSuggestion(answer: string): string {
  const trimmed = answer.trim().toLowerCase();
  const match = trimmed.match(/^[a-z0-9_.-]+=(.+)$/i);
  return (match?.[1] ?? trimmed).trim();
}

export function freshSuggestions(
  suggestions: string[] | undefined,
  taken: readonly string[],
): string[] {
  const used = new Set(taken.map(takenSuggestion).filter(Boolean));
  return (suggestions ?? [])
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !used.has(s.toLowerCase()));
}

export function dtoToLocal(row: ChatMessageDto): LocalChatMessage {
  const meta =
    row.meta && typeof row.meta === "object" && !Array.isArray(row.meta)
      ? (row.meta as Record<string, unknown>)
      : {};
  const historyItem =
    meta.historyItem && typeof meta.historyItem === "object"
      ? (meta.historyItem as {
          previewUrls?: unknown;
          style?: unknown;
          topic?: unknown;
          frameCount?: unknown;
          groupId?: unknown;
          createdAt?: unknown;
        })
      : null;
  const kind = isChatMessageKind(meta.kind) ? meta.kind : undefined;
  const frameCount =
    typeof historyItem?.frameCount === "number"
      ? historyItem.frameCount
      : typeof meta.frameCount === "number"
        ? meta.frameCount
        : undefined;

  return {
    id: row.id,
    role: isChatMessageRoleSafe(row.role)
      ? row.role
      : ChatMessageRole.User,
    content: stripSelectedObjectHint(row.content) || row.content,
    kind,
    mediaKind: isMediaKind(meta.mediaKind) ? meta.mediaKind : undefined,
    createdAt: row.createdAt,
    styleName:
      typeof historyItem?.style === "string" && historyItem.style.trim()
        ? historyItem.style
        : typeof meta.style === "string" && meta.style.trim()
          ? meta.style
          : undefined,
    topic:
      typeof historyItem?.topic === "string" && historyItem.topic.trim()
        ? historyItem.topic
        : undefined,
    frameCount,
    groupId:
      typeof historyItem?.groupId === "string" && historyItem.groupId.trim()
        ? historyItem.groupId.trim()
        : undefined,
    suggestions: Array.isArray(meta.suggestions)
      ? meta.suggestions.filter((s): s is string => typeof s === "string")
      : undefined,
    readyToGenerate: meta.readyToGenerate === true,
    format: typeof meta.format === "string" ? meta.format : undefined,
    previewUrls: Array.isArray(historyItem?.previewUrls)
      ? historyItem.previewUrls.filter(
          (u): u is string => typeof u === "string",
        )
      : Array.isArray(meta.previewUrls)
        ? meta.previewUrls.filter((u): u is string => typeof u === "string")
        : undefined,
    sourceUrls: Array.isArray(meta.sourceUrls)
      ? meta.sourceUrls.filter((u): u is string => typeof u === "string")
      : Array.isArray(historyItem?.previewUrls)
        ? historyItem.previewUrls.filter(
            (u): u is string => typeof u === "string",
          )
        : Array.isArray(meta.previewUrls)
          ? meta.previewUrls.filter((u): u is string => typeof u === "string")
          : undefined,
  };
}

function isChatMessageRoleSafe(
  value: string,
): value is ChatMessageRoleT {
  return (
    value === ChatMessageRole.Assistant ||
    value === ChatMessageRole.Generation ||
    value === ChatMessageRole.System ||
    value === ChatMessageRole.User
  );
}

export function answerFromFollowUp(
  messages: LocalChatMessage[],
  index: number,
): QuestionAnswer | null {
  const next = messages[index + 1];
  if (!next || next.role !== ChatMessageRole.User) return null;
  if (next.kind !== ChatMessageKind.ClarifyingAnswer) return null;
  return { ids: [], labels: [next.content] };
}

export function topicSeed(
  topic: string,
  messages: LocalChatMessage[],
  fallback: string,
) {
  const seed =
    topic.trim() ||
    messages.find((m) => m.role === ChatMessageRole.User)?.content ||
    fallback;
  return stripSelectedObjectHint(seed) || seed.trim();
}

/** Brief is over once a result or a new user prompt follows the question. */
export function briefClosedAfter(
  messages: LocalChatMessage[],
  index: number,
): boolean {
  return messages.slice(index + 1).some((msg) => {
    if (msg.kind === ChatMessageKind.ClarifyingAnswer) return false;
    if (msg.role === ChatMessageRole.Assistant) return false;
    return true;
  });
}

/** Ready-to-generate briefs are not a chat turn — generation starts immediately. */
export function isReadyBriefMessage(message: LocalChatMessage): boolean {
  return (
    message.role === ChatMessageRole.Assistant &&
    message.readyToGenerate === true &&
    (message.suggestions?.length ?? 0) === 0
  );
}

export function withoutReadyBriefMessages(
  messages: LocalChatMessage[],
): LocalChatMessage[] {
  return messages.filter((message) => !isReadyBriefMessage(message));
}

export function lastLiveQuestionIndex(
  messages: LocalChatMessage[],
): number {
  return messages.reduce((last, msg, msgIndex) => {
    if (
      msg.role !== ChatMessageRole.Assistant ||
      (msg.suggestions?.length ?? 0) === 0
    ) {
      return last;
    }
    if (answerFromFollowUp(messages, msgIndex)) return last;
    if (briefClosedAfter(messages, msgIndex)) return last;
    return msgIndex;
  }, -1);
}

export function mergeAnalyzeMessages(params: {
  prev: LocalChatMessage[];
  incoming: LocalChatMessage[];
  clarifyingAnswer: boolean;
  takenAnswers: readonly string[];
}): LocalChatMessage[] {
  const incoming = params.incoming.map((local) => {
    if (!local.suggestions?.length) return local;
    return {
      ...local,
      suggestions: freshSuggestions(local.suggestions, params.takenAnswers),
    };
  });
  const withoutLocal = params.prev.filter(
    (m) =>
      !isLocalUserChatMessageId(m.id) && !isLocalAnswerChatMessageId(m.id),
  );

  if (params.clarifyingAnswer) {
    const answer = incoming.find(
      (m) => m.kind === ChatMessageKind.ClarifyingAnswer,
    );
    const assistants = incoming.filter(
      (m) => m.role === ChatMessageRole.Assistant,
    );
    return withoutReadyBriefMessages([
      ...withoutLocal,
      ...(answer ? [answer] : []),
      ...assistants,
    ]);
  }

  const serverUser = incoming.find(
    (m) =>
      m.role === ChatMessageRole.User &&
      m.kind !== ChatMessageKind.ClarifyingAnswer,
  );
  const rest = incoming.filter((m) => m.id !== serverUser?.id);
  const kept = params.prev.flatMap((message) => {
    if (isLocalUserChatMessageId(message.id)) {
      return serverUser ? [serverUser] : [];
    }
    if (isLocalAnswerChatMessageId(message.id)) return [];
    return [message];
  });
  const seen = new Set(kept.map((message) => message.id));
  const extra = rest.filter((message) => !seen.has(message.id));
  if (serverUser && !seen.has(serverUser.id)) {
    return withoutReadyBriefMessages([...kept, serverUser, ...extra]);
  }
  return withoutReadyBriefMessages([...kept, ...extra]);
}
