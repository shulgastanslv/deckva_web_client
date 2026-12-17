"use client";

import { useEffect } from "react";

import {
  createChatSession,
  listChatMessages,
  listChatSessions,
  type ChatSessionDto,
} from "@/actions/chat";
import { listAiStyles, type AiStyleInfo } from "@/actions/generate-canvas";
import {
  listPersonalStyles,
  type PersonalStyleDto,
} from "@/actions/personal-styles";
import {
  localizeBuiltinCommands,
  skillCreatorCommand,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import type { LocalChatMessage } from "@/lib/studio/chat-message";
import { applyPanelMessages } from "@/lib/studio/generation-panel-sessions";
import { personalStyleToCommand } from "@/lib/studio/personal-style-command";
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
  chatMessagesLength: number;
  busy: boolean;
  isGenerating: boolean;
  bootstrapStartedRef: MutableRefObject<string | null>;
  slidesCountRef: MutableRefObject<number>;
  skillCreatorTitle: string;
  skillCreatorHint: string;
  skillCreatorWelcome: string;
  localizeBuiltin: (key: "cmdImage" | "cmdImageHint" | "cmdVideo" | "cmdVideoHint" | "cmdCarousel" | "cmdCarouselHint") => string;
  setSessions: Dispatch<SetStateAction<ChatSessionDto[]>>;
  setActiveSessionId: Dispatch<SetStateAction<string | null>>;
  setChatMessages: Dispatch<SetStateAction<LocalChatMessage[]>>;
  setAnswers: Dispatch<SetStateAction<string[]>>;
  setAwaitingConsent: Dispatch<SetStateAction<boolean>>;
  setSessionsReady: Dispatch<SetStateAction<boolean>>;
  setStyleName: Dispatch<SetStateAction<string | null>>;
  setThinking: Dispatch<SetStateAction<boolean>>;
  setActiveCommand: Dispatch<SetStateAction<ChatCommand | null>>;
  setStyles: Dispatch<SetStateAction<AiStyleInfo[]>>;
  setPersonalStyles: Dispatch<SetStateAction<PersonalStyleDto[]>>;
  setStylesLoading: Dispatch<SetStateAction<boolean>>;
  runAnalyze: (text: string) => void;
}) {
  const {
    canvasId,
    studioChatBootstrap,
    sessionsReady,
    activeSessionId,
    chatMessagesLength,
    busy,
    isGenerating,
    bootstrapStartedRef,
    slidesCountRef,
    setSessions,
    setActiveSessionId,
    setChatMessages,
    setAnswers,
    setAwaitingConsent,
    setSessionsReady,
    setStyleName,
    setThinking,
    setActiveCommand,
    setStyles,
    setPersonalStyles,
    setStylesLoading,
    runAnalyze,
    skillCreatorTitle,
    skillCreatorHint,
    skillCreatorWelcome,
    localizeBuiltin,
  } = params;

  useEffect(() => {
    let cancelled = false;
    setStylesLoading(true);
    void Promise.all([listAiStyles(), listPersonalStyles()])
      .then(([ai, personal]) => {
        if (cancelled) return;
        if (ai.success) setStyles(ai.styles);
        if (personal.success) setPersonalStyles(personal.styles);
      })
      .finally(() => {
        if (!cancelled) setStylesLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // Load once per panel mount — setters from useState are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!canvasId) {
      setSessionsReady(false);
      return;
    }
    let cancelled = false;
    setSessionsReady(false);
    void (async () => {
      const listed = await listChatSessions({ canvasId });
      if (cancelled || !listed.success) return;
      if (listed.sessions.length === 0) {
        const created = await createChatSession({ canvasId });
        if (!created.success || cancelled) return;
        setSessions([created.session]);
        setActiveSessionId(created.session.id);
        setChatMessages([]);
        setAnswers([]);
        setAwaitingConsent(false);
        if (!cancelled) setSessionsReady(true);
        return;
      }
      setSessions(listed.sessions);
      const first = listed.sessions[0]!;
      setActiveSessionId(first.id);
      const msgs = await listChatMessages({ sessionId: first.id });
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
    if (studioChatBootstrap?.styleName) {
      setStyleName(studioChatBootstrap.styleName);
    }
    if (studioChatBootstrap?.slidesCount) {
      slidesCountRef.current = studioChatBootstrap.slidesCount;
    }
  }, [setStyleName, slidesCountRef, studioChatBootstrap]);

  useEffect(() => {
    if (!studioChatBootstrap || !sessionsReady || !canvasId || !activeSessionId) {
      return;
    }
    if (bootstrapStartedRef.current === canvasId) return;
    if (chatMessagesLength > 0) {
      bootstrapStartedRef.current = canvasId;
      useInfinityStore.getState().clearStudioChatBootstrap();
      return;
    }
    if (busy || isGenerating) return;

    if (studioChatBootstrap.mode === "skill-creator") {
      bootstrapStartedRef.current = canvasId;
      setActiveCommand(
        skillCreatorCommand(skillCreatorTitle, skillCreatorHint),
      );
      setThinking(false);
      setChatMessages([
        {
          id: `local-assistant-skill-${Date.now()}`,
          role: ChatMessageRole.Assistant,
          content: skillCreatorWelcome,
        },
      ]);
      useInfinityStore.getState().clearStudioChatBootstrap();
      return;
    }

    const text = studioChatBootstrap.topic.trim();
    if (text.length < 2) {
      bootstrapStartedRef.current = canvasId;
      if (studioChatBootstrap.styleName) {
        setStyleName(studioChatBootstrap.styleName);
      }
      if (studioChatBootstrap.personalStyleId) {
        const personalId = studioChatBootstrap.personalStyleId;
        void listPersonalStyles().then((result) => {
          if (!result.success) return;
          const row = result.styles.find((s) => s.id === personalId);
          if (!row) return;
          setPersonalStyles(result.styles);
          setActiveCommand(personalStyleToCommand(row));
        });
      }
      if (studioChatBootstrap.builtinSlash) {
        const slash = studioChatBootstrap.builtinSlash;
        const match = localizeBuiltinCommands(localizeBuiltin).find(
          (cmd) => cmd.slash === slash,
        );
        if (match) setActiveCommand(match);
      }
      useInfinityStore.getState().clearStudioChatBootstrap();
      useInfinityStore.getState().setCanvasRevealed(false);
      return;
    }
    bootstrapStartedRef.current = canvasId;
    slidesCountRef.current = studioChatBootstrap.slidesCount;
    if (studioChatBootstrap.styleName) {
      setStyleName(studioChatBootstrap.styleName);
    }
    const thinkingOn = studioChatBootstrap.thinking !== false;
    setThinking(thinkingOn);
    setChatMessages([
      {
        id: `local-user-${Date.now()}`,
        role: ChatMessageRole.User,
        content: text,
      },
    ]);
    useInfinityStore.getState().clearStudioChatBootstrap();
    if (!thinkingOn) {
      setAwaitingConsent(true);
      return;
    }
    runAnalyze(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    studioChatBootstrap,
    sessionsReady,
    canvasId,
    activeSessionId,
    chatMessagesLength,
    busy,
    isGenerating,
  ]);
}