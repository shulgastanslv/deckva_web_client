"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { type ChatSessionDto } from "@/actions/chat";
import type { AiStyleInfo } from "@/actions/generate-canvas";
import { type PersonalStyleDto } from "@/actions/personal-styles";
import { useGenerationPanelChrome } from "@/hooks/generation-panel/use-generation-chrome";
import { useGenerationPanelDerived } from "@/hooks/generation-panel/use-generation-derived";
import { useGenerationPanelEffects } from "@/hooks/use-generation-panel-effects";
import type { ThinkingStatus, ThinkingStep } from "@/components/thinking-trace";
import { useInfinityManager } from "@/context/infinity-canvas";
import { discardSkeletonPlaceholders } from "@/lib/infinity/discard-skeleton-placeholders";
import {
  isSlashMenuOpen,
  slashQuery,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { topicSeed, type LocalChatMessage } from "@/lib/studio/chat-message";
import { useGenerationPanelCommands } from "@/lib/studio/generation-panel-commands";
import { endTraceSteps, isOutputtingTrace } from "@/lib/studio/generation-panel-helpers";
import { useGenerationPanelRunners } from "@/lib/studio/generation-panel-runs";
import { useGenerationPanelSessionActions } from "@/lib/studio/generation-panel-session-actions";
import { useGenerationPanelSubmit } from "@/lib/studio/generation-panel-submit";
import { fallbackAiStyles } from "@/lib/studio/ai-style-ids";
import { formatTraceLabelKey, parseAgentFormat } from "@/lib/ai/formats";
import { resolveAgentFormat } from "@/lib/studio/chat-commands";
import { readGenerationPrefs } from "@/lib/studio/generation-prefs";
import { useGenerationStore } from "@/store/generation";
import { useInfinityStore } from "@/store/useInfinityStore";

export function useGenerationPanel(props: {
  onStudioGenerateComplete?: () => void;
}) {
  const t = useTranslations("infinity.generate");
  const tCommands = useTranslations("infinity.generate.commands");
  const locale = useLocale();
  const language = locale === "en" || locale === "be" ? locale : "ru";
  const canvasId = useInfinityStore((s) => s.canvasId);
  const canvasTitle = useInfinityStore((s) => s.canvasTitle);
  const documentEpoch = useInfinityStore((s) => s.documentEpoch);
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const studioChatBootstrap = useInfinityStore((s) => s.studioChatBootstrap);
  const manager = useInfinityManager();

  const [sessions, setSessions] = useState<ChatSessionDto[]>([]);
  const [activeSessionId, setActiveSessionIdState] = useState<string | null>(
    null,
  );
  const setActiveSessionId = (sessionId: string | null) => {
    setActiveSessionIdState(sessionId);
    useInfinityStore.getState().setActiveChatSessionId(sessionId);
  };
  const [chatMessages, setChatMessages] = useState<LocalChatMessage[]>([]);
  const [topic, setTopic] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [briefField, setBriefField] = useState<string | null>(null);
  const {
    awaitingConsent,
    galleryOpen,
    historyOpen,
    historyQuery,
    stylesOpen,
    stylesQuery,
    saveSkillOpen,
    busy,
    setAwaitingConsent,
    setGalleryOpen,
    setHistoryOpen,
    setHistoryQuery,
    setStylesOpen,
    setStylesQuery,
    setSaveSkillOpen,
    setBusy,
  } = useGenerationPanelChrome();
  const resetChrome = useGenerationStore((s) => s.resetChrome);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryTitle, setGalleryTitle] = useState("");
  const [renamingSessionId, setRenamingSessionId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [thinking, setThinking] = useState(true);
  const [styles, setStyles] = useState<AiStyleInfo[]>(() => fallbackAiStyles());
  const [personalStyles, setPersonalStyles] = useState<PersonalStyleDto[]>([]);
  const [stylesLoading, setStylesLoading] = useState(false);
  const [styleName, setStyleName] = useState<string | null>(null);
  const [activeCommand, setActiveCommand] = useState<ChatCommand | null>(null);
  const selectedFormat = resolveAgentFormat(activeCommand);
  const formatRef = useRef(selectedFormat);
  const [traceStatus, setTraceStatus] = useState<ThinkingStatus>("done");
  const [traceSteps, setTraceSteps] = useState<ThinkingStep[]>([]);
  const [traceStartedAt, setTraceStartedAt] = useState<number | undefined>();
  const [sessionsReady, setSessionsReady] = useState(false);
  const workTokenRef = useRef(0);
  const boardBeforeGenerateRef = useRef<
    import("@/lib/infinity/types").InfinityDocument | null
  >(null);
  const bootstrapStartedRef = useRef<string | null>(null);
  const prefsBootRef = useRef(false);
  const slidesCountRef = useRef(6);
  const [slidesCount, setSlidesCount] = useState(6);
  const [sessionBrand, setSessionBrand] = useState<string | null>(null);
  const sessionBrandRef = useRef<string | null>(null);
  const styleNameRef = useRef<string | null>(null);
  const pendingBriefTextRef = useRef("");
  const pendingEditRef = useRef<{
    kind: "topic" | "answer" | "skip";
    answerId?: string;
    questionId?: string;
  } | null>(null);
  const skipQuestionsOnceRef = useRef(false);
  const pendingGenerateRef = useRef<{
    text: string;
    answers: string[];
    sessionId: string;
    replaceLastGeneration?: boolean;
  } | null>(null);
  useEffect(() => {
    styleNameRef.current = styleName;
    sessionBrandRef.current = sessionBrand;
  }, [styleName, sessionBrand]);

  useEffect(() => {
    formatRef.current = selectedFormat;
  }, [selectedFormat]);

  useEffect(() => {
    resetChrome();
  }, [canvasId, resetChrome]);

  const {
    activeSession,
    chatTitle,
    localizeStyle,
    localizeStyleHint,
    filteredSessions,
    filteredStyles,
    selectedStyle,
    personalCommands,
    emptyCommands,
    exploreCommands,
    favoriteCommands,
  } = useGenerationPanelDerived({
    sessions,
    activeSessionId,
    historyQuery,
    styles,
    stylesQuery,
    styleName,
    personalStyles,
    format: resolveAgentFormat(activeCommand),
    t,
    tCommands,
  });

  const slashMenuOpen = isSlashMenuOpen(topic);
  const slashFilter = slashQuery(topic);
  const working = busy || isGenerating;
  const busyFormat = useInfinityStore((s) => s.busyFormat);
  const outputting = isOutputtingTrace(
    traceStatus,
    traceSteps,
    t(
      formatTraceLabelKey(
        parseAgentFormat(busyFormat, resolveAgentFormat(activeCommand)),
      ),
    ),
  );

  const beginTrace = useCallback((steps: ThinkingStep[]) => {
    setTraceSteps(steps);
    setTraceStatus("running");
    setTraceStartedAt(Date.now());
  }, []);

  const endTrace = (status: ThinkingStatus) => {
    setTraceStatus(status);
    setTraceSteps((prev) => endTraceSteps(prev, status));
  };

  const cancelWork = () => {
    workTokenRef.current += 1;
    setBusy(false);
    useInfinityStore.getState().setGenerating(false);
    endTrace("cancelled");
    toast.message(t("cancelled"));
    void restoreBoardBeforeGenerate().finally(() => {
      void discardSkeletonPlaceholders(manager);
    });
  };

  const showGeneratePanel = (
    text: string,
    nextAnswers: string[],
    sessionId: string,
    replaceLastGeneration = false,
  ) => {
    pendingBriefTextRef.current = text;
    pendingGenerateRef.current = {
      text,
      answers: nextAnswers,
      sessionId,
      replaceLastGeneration,
    };
    setAwaitingConsent(true);
    endTrace("done");
  };

  const askConsent = () => {
    const seed = topicSeed(
      pendingBriefTextRef.current || topic,
      chatMessages,
      "",
    );
    const sessionId = activeSession?.id;
    if (sessionId && seed.length >= 2) {
      showGeneratePanel(seed, answers, sessionId);
      return;
    }
    setAwaitingConsent(true);
    endTrace("done");
  };

  const { ensureSession, runGenerate, runAnalyze, runMedia, restoreBoardBeforeGenerate } =
    useGenerationPanelRunners({
      canvasId,
      manager,
      language,
      styleName,
      styleNameRef,
      slidesCountRef,
      format: selectedFormat,
      formatRef,
      sessionBrand,
      sessionBrandRef,
      workTokenRef,
      pendingBriefTextRef,
      boardBeforeGenerateRef,
      busy,
      isGenerating,
      t,
      onStudioGenerateComplete: props.onStudioGenerateComplete,
      setBusy,
      setChatMessages,
      setAnswers,
      setSessions,
      setActiveSessionId,
      setBriefField,
      setAwaitingConsent,
      beginTrace,
      setTraceSteps,
      endTrace,
      askConsent,
    });

  const {
    pickCommand,
    applyPanelSkill,
    toggleFavorite,
    startSkillCreator,
    setDefaultSkillId,
    pickStyle,
    updateSlidesPref,
    updateBrandPref,
  } = useGenerationPanelCommands({
    topic,
    personalStyles,
    personalCommands,
    styleNameRef,
    formatRef,
    slidesCountRef,
    sessionBrandRef,
    tCommands,
    setActiveCommand,
    setStyleName,
    setTopic,
    setStylesOpen,
    setStylesQuery,
    setSlidesCount,
    setSessionBrand,
    setPersonalStyles,
  });

  const {
    submit,
    confirmGenerate,
    skipClarifying,
    answerClarifying,
    removeMessage,
    editMessage,
    regenerateMessage,
    sendFollowUp,
    saveBriefAsSkill,
  } = useGenerationPanelSubmit({
    topic,
    busy,
    isGenerating,
    thinking,
    slashMenuOpen,
    answers,
    briefField,
    styleName,
    sessionBrand,
    chatMessages,
    activeSession,
    activeCommand,
    manager,
    language,
    t,
    tHas: (key) => t.has(key),
    tCommands,
    workTokenRef,
    slidesCountRef,
    sessionBrandRef,
    styleNameRef,
    pendingBriefTextRef,
    pendingEditRef,
    skipQuestionsOnceRef,
    pendingGenerateRef,
    setBusy,
    setChatMessages,
    setAnswers,
    setBriefField,
    setAwaitingConsent,
    setTopic,
    setSlidesCount,
    setSessionBrand,
    setPersonalStyles,
    setSaveSkillOpen,
    beginTrace,
    endTrace,
    ensureSession,
    runGenerate,
    runAnalyze,
    runMedia,
    pickCommand,
  });

  const { loadSession, createNewChat, finishRename, deleteSession } =
    useGenerationPanelSessionActions({
      canvasId,
      activeSessionId,
      renameDraft,
      pendingBriefTextRef,
      pendingGenerateRef,
      setChatMessages,
      setAnswers,
      setAwaitingConsent,
      setTopic,
      setTraceSteps,
      setTraceStatus,
      setActiveSessionId,
      setBriefField,
      setSessions,
      setRenamingSessionId,
    });

  const openGallery = (urls: string[], index: number, title: string) => {
    setGalleryUrls(urls);
    setGalleryIndex(index);
    setGalleryTitle(title);
    setGalleryOpen(true);
  };

  const syncedCanvasTitleRef = useRef(canvasTitle);
  useEffect(() => {
    if (syncedCanvasTitleRef.current === canvasTitle) return;
    syncedCanvasTitleRef.current = canvasTitle;
    const next = canvasTitle.trim();
    if (!next || !activeSessionId) return;
    setSessions((prev) =>
      prev.map((session) =>
        session.id === activeSessionId ? { ...session, title: next } : session,
      ),
    );
  }, [canvasTitle, activeSessionId]);

  useEffect(() => {
    if (working) return;
    const live = useInfinityStore.getState().document;
    if (!live.objects.some((obj) => obj.infinitySkeleton === true)) return;
    void discardSkeletonPlaceholders(manager);
  }, [working, manager, canvasId, documentEpoch]);

  const chatHydrateKey = chatMessages
    .map((item) => `${item.id}:${item.groupId ?? ""}:${item.frameCount ?? 0}`)
    .join("|");

  useEffect(() => {
    if (!manager || working || chatMessages.length === 0) return;
    let cancelled = false;
    void import("@/lib/studio/carousel-chat-previews").then(
      async ({ hydrateCarouselChatPreviews }) => {
        const next = await hydrateCarouselChatPreviews(manager, chatMessages);
        if (!cancelled && next) setChatMessages(next);
      },
    );
    return () => {
      cancelled = true;
    };
    // chatMessages is read on purpose; preview URL updates must not retrigger capture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manager, working, documentEpoch, chatHydrateKey]);

  useEffect(() => {
    if (prefsBootRef.current) return;
    prefsBootRef.current = true;
    const prefs = readGenerationPrefs();
    slidesCountRef.current = prefs.slidesCount;
    setSlidesCount(prefs.slidesCount);
    sessionBrandRef.current = prefs.brandHandle;
    setSessionBrand(prefs.brandHandle);
  }, []);

  useEffect(() => {
    const count = studioChatBootstrap?.slidesCount;
    if (count) {
      slidesCountRef.current = count;
      setSlidesCount(count);
    }
    const brand = studioChatBootstrap?.brand?.trim();
    if (brand) {
      sessionBrandRef.current = brand;
      setSessionBrand(brand);
    }
  }, [studioChatBootstrap]);

  useGenerationPanelEffects({
    canvasId,
    studioChatBootstrap,
    sessionsReady,
    activeSessionId,
    chatMessagesLength: chatMessages.length,
    busy,
    isGenerating,
    bootstrapStartedRef,
    slidesCountRef,
    formatRef,
    skillCreatorTitle: tCommands("skillCreator"),
    skillCreatorHint: tCommands("skillCreatorHint"),
    skillCreatorWelcome: t("skillCreatorWelcome"),
    localizeBuiltin: (key) => tCommands(key),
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
    runAnalyze: (text, opts) => {
      pendingBriefTextRef.current = text;
      void runAnalyze(text, activeSession, [], opts);
    },
  });

  return {
    chatTitle,
    historyOpen,
    setHistoryOpen,
    historyQuery,
    setHistoryQuery,
    filteredSessions,
    activeSessionId,
    renamingSessionId,
    setRenamingSessionId,
    renameDraft,
    setRenameDraft,
    createNewChat,
    finishRename,
    deleteSession,
    loadSession,
    chatMessages,
    working,
    traceStatus,
    traceSteps,
    traceStartedAt,
    outputting,
    awaitingConsent,
    answers,
    stylesLoading,
    styles,
    styleName,
    setStyleName,
    localizeStyle,
    localizeStyleHint,
    filteredStyles,
    selectedStyle,
    emptyCommands,
    exploreCommands,
    favoriteCommands,
    personalCommands,
    slashMenuOpen,
    slashFilter,
    topic,
    setTopic,
    activeCommand,
    setActiveCommand,
    pickCommand,
    thinking,
    setThinking,
    stylesOpen,
    setStylesOpen,
    stylesQuery,
    setStylesQuery,
    pickStyle,
    personalStyles,
    toggleFavorite,
    submit: (override?: string) => {
      if (override) skipQuestionsOnceRef.current = true;
      return submit(override);
    },
    cancelWork,
    confirmGenerate,
    skipClarifying,
    answerClarifying,
    askConsent,
    editMessage,
    regenerateMessage,
    sendFollowUp,
    removeMessage,
    openGallery,
    startSkillCreator,
    galleryOpen,
    setGalleryOpen,
    galleryUrls,
    galleryIndex,
    galleryTitle,
    sessionBrand,
    slidesCount,
    saveSkillOpen,
    setSaveSkillOpen,
    saveBriefAsSkill,
    setDefaultSkillId,
    updateSlidesPref,
    updateBrandPref,
    applyPanelSkill,
    dismissConsent: () => {
      pendingGenerateRef.current = null;
      setAwaitingConsent(false);
    },
    t,
  };
}
