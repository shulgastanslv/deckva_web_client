"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { type ChatSessionDto } from "@/actions/chat";
import { useGenerationPanelEffects } from "@/hooks/use-generation-panel-effects";
import type { ThinkingStatus, ThinkingStep } from "@/components/thinking-trace";
import { useInfinityManager } from "@/context/infinity-canvas";
import { discardSkeletonPlaceholders } from "@/lib/infinity/discard-skeleton-placeholders";
import { stripSelectedObjectHint } from "@/lib/infinity/selected-object";
import {
  applyCommandToPrompt,
  isSlashMenuOpen,
  localizeBuiltinCommands,
  resolveAgentFormat,
  slashQuery,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { type LocalChatMessage } from "@/lib/studio/chat-message";
import {
  endTraceSteps,
  filterGenerationSessions,
  isOutputtingTrace,
} from "@/lib/studio/generation-panel-helpers";
import { useGenerationPanelRunners } from "@/lib/studio/generation-panel-runs";
import { useGenerationPanelSessionActions } from "@/lib/studio/generation-panel-session-actions";
import { useGenerationPanelSubmit } from "@/lib/studio/generation-panel-submit";
import { defaultSlidesCount, formatTraceLabelKey, parseAgentFormat } from "@/lib/ai/formats";
import { readGenerationPrefs, writeGenerationPrefs } from "@/lib/studio/generation-prefs";
import { useGenerationStore } from "@/store/generation";
import { useInfinityStore } from "@/store/useInfinityStore";

export function useGenerationPanel(props: {
  onStudioGenerateComplete?: () => void;
}) {
  const t = useTranslations("infinity.generate");
  const tCommands = useTranslations("infinity.generate.commands");
  const tErrors = useTranslations("errors");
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
    galleryOpen,
    historyOpen,
    historyQuery,
    busy,
    setGalleryOpen,
    setHistoryOpen,
    setHistoryQuery,
    setBusy,
    resetChrome,
  } = useGenerationStore((state) => state);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryTitle, setGalleryTitle] = useState("");
  const [renamingSessionId, setRenamingSessionId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [thinking, setThinking] = useState(true);
  const commands = useMemo(() => localizeBuiltinCommands(tCommands), [tCommands]);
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
  const sessionBrandRef = useRef<string | null>(null);
  const publicWorkStyleRef = useRef<string | null>(null);
  const pendingBriefTextRef = useRef("");
  const pendingEditRef = useRef<{
    kind: "topic" | "answer" | "skip";
    answerId?: string;
    questionId?: string;
  } | null>(null);
  const skipQuestionsOnceRef = useRef(false);
  useEffect(() => {
    resetChrome();
  }, [canvasId, resetChrome]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  const chatTitle = stripSelectedObjectHint(activeSession?.title ?? "") || t("title");
  const filteredSessions = useMemo(
    () => filterGenerationSessions(sessions, historyQuery, t("title")),
    [sessions, historyQuery, t],
  );

  const slashMenuOpen = isSlashMenuOpen(topic);
  const slashFilter = slashQuery(topic);
  const working = busy || isGenerating;
  const busyFormat = useInfinityStore((s) => s.busyFormat);
  const outputting = isOutputtingTrace(
    traceStatus,
    traceSteps,
    t(formatTraceLabelKey(parseAgentFormat(busyFormat, selectedFormat))),
  );

  const beginTrace = (steps: ThinkingStep[]) => {
    setTraceSteps(steps);
    setTraceStatus("running");
    setTraceStartedAt(Date.now());
  };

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

  const { ensureSession, runGenerate, runAnalyze, restoreBoardBeforeGenerate } =
    useGenerationPanelRunners({
      canvasId,
      manager,
      language,
      publicWorkStyleRef,
      slidesCountRef,
      formatRef,
      sessionBrandRef,
      workTokenRef,
      pendingBriefTextRef,
      boardBeforeGenerateRef,
      t,
      timeoutMessage: tErrors("aiTimedOut"),
      onStudioGenerateComplete: props.onStudioGenerateComplete,
      setBusy,
      setChatMessages,
      setAnswers,
      setSessions,
      setActiveSessionId,
      setBriefField,
      beginTrace,
      setTraceSteps,
      endTrace,
    });

  const updateSlidesPref = (count: number) => {
    slidesCountRef.current = count;
    setSlidesCount(count);
    writeGenerationPrefs({ slidesCount: count });
  };

  const updateBrandPref = (handle: string | null) => {
    const next = handle?.trim().slice(0, 80) || null;
    sessionBrandRef.current = next;
    writeGenerationPrefs({ brandHandle: next });
  };

  const pickCommand = (command: ChatCommand | null) => {
    const format = resolveAgentFormat(command);
    formatRef.current = format;
    setActiveCommand(command);
    if (command?.id !== activeCommand?.id) {
      updateSlidesPref(defaultSlidesCount(format));
    }
    setTopic(applyCommandToPrompt);
  };

  const {
    submit,
    skipClarifying,
    answerClarifying,
    removeMessage,
    editMessage,
    regenerateMessage,
    sendFollowUp,
  } = useGenerationPanelSubmit({
    topic,
    busy,
    isGenerating,
    thinking,
    slashMenuOpen,
    answers,
    briefField,
    chatMessages,
    activeSession,
    activeCommand,
    manager,
    t,
    workTokenRef,
    slidesCountRef,
    sessionBrandRef,
    formatRef,
    pendingBriefTextRef,
    pendingEditRef,
    skipQuestionsOnceRef,
    setChatMessages,
    setAnswers,
    setBriefField,
    setTopic,
    updateSlidesPref,
    updateBrandPref,
    ensureSession,
    runGenerate,
    runAnalyze,
  });

  const { loadSession, createNewChat, finishRename, deleteSession } =
    useGenerationPanelSessionActions({
      canvasId,
      activeSessionId,
      renameDraft,
      pendingBriefTextRef,
      setChatMessages,
      setAnswers,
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
    }
  }, [studioChatBootstrap]);

  useGenerationPanelEffects({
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
    runAnalyze: (text, opts) => {
      pendingBriefTextRef.current = text;
      return runAnalyze(text, activeSession, [], opts);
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
    answers,
    commands,
    slashMenuOpen,
    slashFilter,
    topic,
    setTopic,
    activeCommand,
    pickCommand,
    thinking,
    setThinking,
    submit: (override?: string) => {
      if (override) skipQuestionsOnceRef.current = true;
      return submit(override);
    },
    cancelWork,
    skipClarifying,
    answerClarifying,
    editMessage,
    regenerateMessage,
    sendFollowUp,
    removeMessage,
    openGallery,
    galleryOpen,
    setGalleryOpen,
    galleryUrls,
    galleryIndex,
    galleryTitle,
    slidesCount,
    t,
  };
}
