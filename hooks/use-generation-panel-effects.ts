"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createChatSession,
  listChatMessages,
  listChatSessions,
  type ChatSessionDto,
} from "@/actions/chat";
import { chatLocalUserId, queryKeys } from "@/lib/keys";
import { resolveAgentFormat, type ChatCommand } from "@/lib/studio/chat-commands";
import { formatGeneratesMedia, type AgentFormat } from "@/lib/ai/formats";
import type { LocalChatMessage } from "@/lib/studio/chat-message";
import { applyPanelMessages } from "@/lib/studio/generation-panel-sessions";
import { clipPipelineTopic } from "@/lib/studio/generation-pipeline";
import { getGenerationStore } from "@/store/generation";
import { ChatMessageRole } from "@/lib/studio/chat-types";
import { useInfinityStore } from "@/store/useInfinityStore";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";

export function useGenerationPanelEffects(params: {
  canvasId: string | null;
  studioChatBootstrap: ReturnType<
    typeof useInfinityStore.getState
  >["studioChatBootstrap"];
  sessionsReady: boolean;
  activeSessionId: string | null;
  busy: boolean;
  isGenerating: boolean;
  bootstrapStartedRef: MutableRefObject<string | null>;
  publicWorkStyleRef: MutableRefObject<string | null>;
  formatRef: MutableRefObject<AgentFormat>;
  commands: ChatCommand[];
  setSessions: Dispatch<SetStateAction<ChatSessionDto[]>>;
  setActiveSessionId: Dispatch<SetStateAction<string | null>>;
  setChatMessages: Dispatch<SetStateAction<LocalChatMessage[]>>;
  setAnswers: Dispatch<SetStateAction<string[]>>;
  setSessionsReady: Dispatch<SetStateAction<boolean>>;
  setThinking: Dispatch<SetStateAction<boolean>>;
  setActiveCommand: Dispatch<SetStateAction<ChatCommand | null>>;
  runAnalyze: (
    text: string,
    opts?: { skipQuestions?: boolean; format?: string | null },
  ) => Promise<boolean> | boolean;
}) {
  const {
    canvasId,
    studioChatBootstrap,
    sessionsReady,
    activeSessionId,
    busy,
    isGenerating,
    bootstrapStartedRef,
    publicWorkStyleRef,
    formatRef,
    commands,
    setSessions,
    setActiveSessionId,
    setChatMessages,
    setAnswers,
    setSessionsReady,
    setThinking,
    setActiveCommand,
    runAnalyze,
  } = params;

  const pendingBuiltinSlash = useInfinityStore((s) => s.pendingBuiltinSlash);
  const queryClient = useQueryClient();
  const [bootstrapAttempt, setBootstrapAttempt] = useState(0);

  useEffect(() => {
    publicWorkStyleRef.current = null;
    formatRef.current = resolveAgentFormat(null);
    setActiveCommand(null);
  }, [canvasId, publicWorkStyleRef, formatRef, setActiveCommand]);

  useEffect(() => {
    if (!pendingBuiltinSlash) return;
    const match = commands.find((cmd) => cmd.slash === pendingBuiltinSlash);
    if (match) {
      formatRef.current = resolveAgentFormat(match);
      setActiveCommand(match);
    }
    useInfinityStore.getState().clearPendingBuiltinSlash();
  }, [pendingBuiltinSlash, commands, setActiveCommand, formatRef]);

  useEffect(() => {
    if (!canvasId) {
      setSessionsReady(false);
      return;
    }
    let cancelled = false;
    setSessionsReady(false);
    void (async () => {
      const listed = await queryClient.fetchQuery({
        queryKey: queryKeys.chats.sessions(canvasId),
        queryFn: () => listChatSessions({ canvasId }),
      });
      if (cancelled) return;
      if (listed.success === false) {
        toast.error(listed.error);
        return;
      }
      if (listed.sessions.length === 0) {
        const created = await createChatSession({ canvasId });
        if (cancelled) return;
        if (created.success === false) {
          toast.error(created.error);
          return;
        }
        setSessions([created.session]);
        setActiveSessionId(created.session.id);
        setChatMessages([]);
        setAnswers([]);
        if (!cancelled) setSessionsReady(true);
        return;
      }
      setSessions(listed.sessions);
      const first = listed.sessions[0]!;
      setActiveSessionId(first.id);
      const msgs = await queryClient.fetchQuery({
        queryKey: queryKeys.chats.messages(first.id),
        queryFn: () => listChatMessages({ sessionId: first.id }),
      });
      if (!cancelled && msgs.success) {
        applyPanelMessages(msgs.messages, setChatMessages);
      }
      if (!cancelled) setSessionsReady(true);
    })();
    return () => {
      cancelled = true;
    };
    // Only re-fetch when the canvas changes — not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasId]);

  useEffect(() => {
    if (!studioChatBootstrap || !sessionsReady || !canvasId || !activeSessionId) {
      return;
    }
    if (bootstrapStartedRef.current === canvasId) return;
    if (busy || isGenerating) return;
    const { format } = studioChatBootstrap;
    const text = clipPipelineTopic(studioChatBootstrap.topic);
    bootstrapStartedRef.current = canvasId;
    publicWorkStyleRef.current = studioChatBootstrap.styleName?.trim() || null;
    formatRef.current = format;
    setActiveCommand(commands.find((cmd) => cmd.slash === format) ?? null);
    if (text.length < 2) {
      useInfinityStore.getState().clearStudioChatBootstrap();
      useInfinityStore.getState().setCanvasRevealed(true);
      return;
    }

    const skipQuestions =
      formatGeneratesMedia(format) ||
      studioChatBootstrap.skipQuestions === true ||
      studioChatBootstrap.thinking === false;

    getGenerationStore().getState().resetChrome();
    useInfinityStore.getState().setGenerating(false);
    setThinking(!skipQuestions);
    setChatMessages([
      {
        id: chatLocalUserId(),
        role: ChatMessageRole.User,
        content: text,
      },
    ]);

    void Promise.resolve(
      runAnalyze(text, { skipQuestions, format }),
    ).then((started) => {
      if (started) {
        useInfinityStore.getState().clearStudioChatBootstrap();
        return;
      }
      if (bootstrapStartedRef.current === canvasId) {
        bootstrapStartedRef.current = null;
      }
      setBootstrapAttempt((attempt) => (attempt < 3 ? attempt + 1 : attempt));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    studioChatBootstrap,
    sessionsReady,
    canvasId,
    activeSessionId,
    busy,
    isGenerating,
    bootstrapAttempt,
    commands,
  ]);
}