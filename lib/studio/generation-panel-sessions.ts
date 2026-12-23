import {
  createChatSession,
  deleteChatSession,
  listChatMessages,
  renameChatSession,
  type ChatMessageDto,
  type ChatSessionDto,
} from "@/actions/chat";
import type { ThinkingStatus, ThinkingStep } from "@/components/thinking-trace";
import {
  dtoToLocal,
  withoutReadyBriefMessages,
  type LocalChatMessage,
} from "@/lib/studio/chat-message";
import { renameCanvas } from "@/actions/canvas";
import { useInfinityStore } from "@/store/useInfinityStore";
import { toast } from "sonner";
import type { Dispatch, SetStateAction } from "react";

export async function createPanelChat(
  canvasId: string,
  setSessions: Dispatch<SetStateAction<ChatSessionDto[]>>,
  setActiveSessionId: Dispatch<SetStateAction<string | null>>,
  resetThread: () => void,
) {
  const created = await createChatSession({ canvasId });
  if (created.success === false) {
    toast.error(created.error);
    return;
  }
  setSessions((prev) => [created.session, ...prev]);
  setActiveSessionId(created.session.id);
  resetThread();
  useInfinityStore.getState().createChat();
}

export async function loadPanelSession(
  sessionId: string,
  setActiveSessionId: Dispatch<SetStateAction<string | null>>,
  setChatMessages: Dispatch<SetStateAction<LocalChatMessage[]>>,
  setAnswers: Dispatch<SetStateAction<string[]>>,
  setBriefField: Dispatch<SetStateAction<string | null>>,
  setAwaitingConsent: Dispatch<SetStateAction<boolean>>,
  setTraceSteps: Dispatch<SetStateAction<ThinkingStep[]>>,
  setTraceStatus: Dispatch<SetStateAction<ThinkingStatus>>,
) {
  setActiveSessionId(sessionId);
  const msgs = await listChatMessages({ sessionId });
  if (msgs.success === false) {
    toast.error(msgs.error);
    return;
  }
  setChatMessages(withoutReadyBriefMessages(msgs.messages.map(dtoToLocal)));
  setAnswers([]);
  setBriefField(null);
  setAwaitingConsent(false);
  setTraceSteps([]);
  setTraceStatus("done");
}

export async function renamePanelSession(
  sessionId: string,
  renameDraft: string,
  fallbackTitle: string,
  setRenamingSessionId: Dispatch<SetStateAction<string | null>>,
  setSessions: Dispatch<SetStateAction<ChatSessionDto[]>>,
) {
  const next = renameDraft.trim() || fallbackTitle;
  setRenamingSessionId(null);
  if (next === fallbackTitle) return;
  const result = await renameChatSession({ sessionId, title: next });
  if (result.success === false) {
    toast.error(result.error);
    return;
  }
  setSessions((prev) =>
    prev.map((row) => (row.id === sessionId ? result.session : row)),
  );
  const canvasId = useInfinityStore.getState().canvasId;
  if (!canvasId) return;
  useInfinityStore.getState().setTitle(next);
  const canvasResult = await renameCanvas({ id: canvasId, title: next });
  if (canvasResult.success === false) toast.error(canvasResult.error);
}

export async function deletePanelSession(
  sessionId: string,
  activeSessionId: string | null,
  setSessions: Dispatch<SetStateAction<ChatSessionDto[]>>,
  setActiveSessionId: Dispatch<SetStateAction<string | null>>,
  onFallbackEmpty: () => void,
  onLoadSession: (id: string) => void,
) {
  const result = await deleteChatSession({ sessionId });
  if (result.success === false) {
    toast.error(result.error);
    return;
  }
  setSessions((prev) => {
    const next = prev.filter((row) => row.id !== sessionId);
    if (activeSessionId === sessionId) {
      const fallback = next[0];
      setActiveSessionId(fallback?.id ?? null);
      if (fallback) onLoadSession(fallback.id);
      else onFallbackEmpty();
    }
    return next;
  });
}

export function applyPanelMessages(
  rows: ChatMessageDto[],
  setChatMessages: Dispatch<SetStateAction<LocalChatMessage[]>>,
) {
  setChatMessages(withoutReadyBriefMessages(rows.map(dtoToLocal)));
}