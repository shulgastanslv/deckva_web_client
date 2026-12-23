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
import { type AiStyleInfo } from "@/actions/generate-canvas";
import { type PersonalStyleDto } from "@/actions/personal-styles";
import {
  useAiStylesQuery,
  usePersonalStylesQuery,
} from "@/lib/studio/query-hooks";
import { queryKeys } from "@/lib/keys";
import { fallbackAiStyles } from "@/lib/studio/ai-style-ids";
import { displayStyleLabel } from "@/lib/studio/ai-style-label";
import {
  ChatCommandKind,
  localizeBuiltinCommands,
  resolveAgentFormat,
  skillCreatorCommand,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { parseAgentFormat } from "@/lib/ai/formats";
import type { LocalChatMessage } from "@/lib/studio/chat-message";
import { applyPanelMessages } from "@/lib/studio/generation-panel-sessions";
import { personalStyleToCommand } from "@/lib/studio/personal-style-command";
import {
  extractSkillFacts,
  pipelineTopicWithSkill,
} from "@/lib/studio/skill-facts";
import { getGenerationStore } from "@/store/generation";
import {
  chatLocalAssistantSkillId,
  chatLocalUserId,
} from "@/lib/keys";
import { ChatMessageRole, RunKind } from "@/lib/studio/chat-types";
import { useInfinityStore } from "@/store/useInfinityStore";
import type { Dispatch, MutableRefObject, SetStateAction } from "react";

function styleNameToCommand(styleName: string): ChatCommand {
  return {
    id: `style-${styleName}`,
    kind: ChatCommandKind.Style,
    title: displayStyleLabel(styleName),
    slash: styleName.replace(/^[spcg]_/, ""),
    styleName,
    runKind: styleName.startsWith("p_")
      ? RunKind.Presentation
      : styleName.startsWith("c_")
        ? RunKind.Ad
        : RunKind.Carousel,
  };
}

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
  slidesCountRef: MutableRefObject<number>;
  styleNameRef: MutableRefObject<string | null>;
  formatRef: MutableRefObject<string>;
  skillCreatorTitle: string;
  skillCreatorHint: string;
  skillCreatorWelcome: string;
  localizeBuiltin: (key:
    | "cmdImage"
    | "cmdImageHint"
    | "cmdVideo"
    | "cmdVideoHint"
    | "cmdCarousel"
    | "cmdCarouselHint"
    | "cmdPresentation"
    | "cmdPresentationHint"
    | "cmdAd"
    | "cmdAdHint"
    | "cmdReel"
    | "cmdReelHint"
    | "cmdText"
    | "cmdTextHint") => string;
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
    slidesCountRef,
    styleNameRef,
    formatRef,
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

  const pendingBuiltinSlash = useInfinityStore((s) => s.pendingBuiltinSlash);
  const queryClient = useQueryClient();
  const [bootstrapAttempt, setBootstrapAttempt] = useState(0);
  const aiStylesQuery = useAiStylesQuery();
  const personalStylesQuery = usePersonalStylesQuery();

  useEffect(() => {
    setStylesLoading(aiStylesQuery.isLoading || personalStylesQuery.isLoading);
    if (aiStylesQuery.data) setStyles(aiStylesQuery.data);
    else if (aiStylesQuery.isError) setStyles(fallbackAiStyles());
    if (personalStylesQuery.data) setPersonalStyles(personalStylesQuery.data);
  }, [
    aiStylesQuery.data,
    aiStylesQuery.isError,
    aiStylesQuery.isLoading,
    personalStylesQuery.data,
    personalStylesQuery.isLoading,
    setPersonalStyles,
    setStyles,
    setStylesLoading,
  ]);

  useEffect(() => {
    if (!pendingBuiltinSlash) return;
    const match = localizeBuiltinCommands(localizeBuiltin).find(
      (cmd) => cmd.slash === pendingBuiltinSlash,
    );
    if (match) {
      formatRef.current = resolveAgentFormat(match);
      setActiveCommand(match);
    }
    useInfinityStore.getState().clearPendingBuiltinSlash();
  }, [pendingBuiltinSlash, localizeBuiltin, setActiveCommand, formatRef]);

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
        setAwaitingConsent(false);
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
    if (busy || isGenerating) return;
    if (
      studioChatBootstrap.personalStyleId &&
      personalStylesQuery.isLoading
    ) {
      return;
    }

    if (studioChatBootstrap.mode === "skill-creator") {
      bootstrapStartedRef.current = canvasId;
      const creator = skillCreatorCommand(skillCreatorTitle, skillCreatorHint);
      formatRef.current = resolveAgentFormat(creator);
      setActiveCommand(creator);
      setThinking(false);
      setChatMessages([
        {
          id: chatLocalAssistantSkillId(),
          role: ChatMessageRole.Assistant,
          content: skillCreatorWelcome,
        },
      ]);
      useInfinityStore.getState().clearStudioChatBootstrap();
      return;
    }

    const applyBootstrapCommand = () => {
      if (studioChatBootstrap.styleName) {
        styleNameRef.current = studioChatBootstrap.styleName;
        setStyleName(studioChatBootstrap.styleName);
      }
      if (studioChatBootstrap.personalStyleId) {
        const personalId = studioChatBootstrap.personalStyleId;
        const styles = personalStylesQuery.data ?? [];
        const row = styles.find((s) => s.id === personalId);
        if (!row) return;
        setPersonalStyles(styles);
        const command = personalStyleToCommand(row);
        formatRef.current = resolveAgentFormat(command);
        setActiveCommand(command);
        const facts = extractSkillFacts(row.prompt);
        if (row.slidesCount) slidesCountRef.current = row.slidesCount;
        else if (facts.slidesCount) slidesCountRef.current = facts.slidesCount;
        if (row.styleName) setStyleName(row.styleName);
        else if (facts.styleName) setStyleName(facts.styleName);
        return;
      }
      const slash =
        studioChatBootstrap.builtinSlash?.trim() ||
        (studioChatBootstrap.format && studioChatBootstrap.format !== "auto"
          ? studioChatBootstrap.format
          : "");
      if (slash) {
        const match = localizeBuiltinCommands(localizeBuiltin).find(
          (cmd) => cmd.slash === slash,
        );
        if (match) {
          formatRef.current = resolveAgentFormat(match);
          setActiveCommand(match);
        }
        return;
      }
      if (studioChatBootstrap.styleName) {
        const command = styleNameToCommand(studioChatBootstrap.styleName);
        formatRef.current = resolveAgentFormat(command);
        setActiveCommand(command);
        return;
      }
      formatRef.current = parseAgentFormat(
        studioChatBootstrap.format ?? studioChatBootstrap.builtinSlash,
      );
    };

    const personalRow = studioChatBootstrap.personalStyleId
      ? (personalStylesQuery.data ?? []).find(
          (s) => s.id === studioChatBootstrap.personalStyleId,
        )
      : null;
    const text = pipelineTopicWithSkill(
      studioChatBootstrap.topic.trim(),
      personalRow ? personalStyleToCommand(personalRow) : null,
    );
    if (text.length < 2) {
      bootstrapStartedRef.current = canvasId;
      applyBootstrapCommand();
      useInfinityStore.getState().clearStudioChatBootstrap();
      useInfinityStore.getState().setCanvasRevealed(true);
      return;
    }

    const slash = studioChatBootstrap.builtinSlash;
    const requested = studioChatBootstrap.format?.trim() || "";
    const format =
      requested && requested !== "auto"
        ? parseAgentFormat(requested)
        : slash
          ? parseAgentFormat(slash)
          : parseAgentFormat(formatRef.current);
    const skipQuestions =
      slash === "image" ||
      slash === "video" ||
      slash === "reel" ||
      studioChatBootstrap.skipQuestions === true ||
      studioChatBootstrap.thinking === false;
    const slidesCount = studioChatBootstrap.slidesCount;

    bootstrapStartedRef.current = canvasId;
    slidesCountRef.current = slidesCount;
    applyBootstrapCommand();
    formatRef.current = format;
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
    personalStylesQuery.data,
    personalStylesQuery.isLoading,
  ]);
}