import type { ChatSessionDto } from "@/actions/chat";
import type { ThinkingStatus, ThinkingStep } from "@/components/thinking-trace";
import type { LocalChatMessage } from "@/lib/studio/chat-message";
import {
  createPanelChat,
  deletePanelSession,
  loadPanelSession,
  renamePanelSession,
} from "@/lib/studio/generation-panel-sessions";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";

export function useGenerationPanelSessionActions(host: {
  canvasId: string | null;
  activeSessionId: string | null;
  renameDraft: string;
  pendingBriefTextRef: MutableRefObject<string>;
  pendingGenerateRef: MutableRefObject<{
    text: string;
    answers: string[];
    sessionId: string;
    replaceLastGeneration?: boolean;
  } | null>;
  setChatMessages: Dispatch<SetStateAction<LocalChatMessage[]>>;
  setAnswers: Dispatch<SetStateAction<string[]>>;
  setAwaitingConsent: (value: boolean) => void;
  setTopic: Dispatch<SetStateAction<string>>;
  setTraceSteps: Dispatch<SetStateAction<ThinkingStep[]>>;
  setTraceStatus: Dispatch<SetStateAction<ThinkingStatus>>;
  setActiveSessionId: Dispatch<SetStateAction<string | null>>;
  setBriefField: Dispatch<SetStateAction<string | null>>;
  setSessions: Dispatch<SetStateAction<ChatSessionDto[]>>;
  setRenamingSessionId: Dispatch<SetStateAction<string | null>>;
}) {
  const pendingBriefTextRef = host.pendingBriefTextRef;
  const pendingGenerateRef = host.pendingGenerateRef;
  const resetThread = () => {
    host.setChatMessages([]);
    host.setAnswers([]);
    host.setAwaitingConsent(false);
    host.setTopic("");
    host.setTraceSteps([]);
    host.setTraceStatus("done");
    pendingBriefTextRef.current = "";
    pendingGenerateRef.current = null;
  };

  const loadSession = async (sessionId: string) => {
    await loadPanelSession(
      sessionId,
      host.setActiveSessionId,
      host.setChatMessages,
      host.setAnswers,
      host.setBriefField,
      host.setAwaitingConsent,
      host.setTraceSteps,
      host.setTraceStatus,
    );
  };

  const createNewChat = async () => {
    if (!host.canvasId) return;
    await createPanelChat(
      host.canvasId,
      host.setSessions,
      host.setActiveSessionId,
      resetThread,
    );
  };

  const finishRename = async (sessionId: string, fallbackTitle: string) => {
    await renamePanelSession(
      sessionId,
      host.renameDraft,
      fallbackTitle,
      host.setRenamingSessionId,
      host.setSessions,
    );
  };

  const deleteSession = async (sessionId: string) => {
    await deletePanelSession(
      sessionId,
      host.activeSessionId,
      host.setSessions,
      host.setActiveSessionId,
      resetThread,
      (id) => void loadSession(id),
    );
  };

  return {
    resetThread,
    loadSession,
    createNewChat,
    finishRename,
    deleteSession,
  };
}
