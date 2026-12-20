"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { type ChatSessionDto } from "@/actions/chat";
import type { AiStyleInfo } from "@/actions/generate-canvas";
import { type PersonalStyleDto } from "@/actions/personal-styles";
import { getOwnCarouselPublishState } from "@/actions/public-feed";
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
import { readGenerationPrefs } from "@/lib/studio/generation-prefs";
import {
  markPublishChatStarted,
  peekPublishChat,
  subscribePendingPublish,
} from "@/lib/studio/pending-publish";
import {
  chatLocalAnswerId,
  chatLocalAssistantSkillId,
} from "@/lib/keys";
import { ChatMessageKind, ChatMessageRole } from "@/lib/studio/chat-types";
import { useGenerationStore } from "@/store/generation";
import {
  carouselPublishSignature,
  readPublishedCarouselSignature,
  writePublishedCarouselSignature,
} from "@/lib/studio/carousel-publish-sync";
import {
  buildCarouselPublishDraft,
  publishDraftWork,
} from "@/lib/studio/publish-selection";
import { emitPublicFeed, useBusEvent } from "@/store/events";
import { useInfinityStore } from "@/store/useInfinityStore";

export function useGenerationPanel(props: {
  onStudioGenerateComplete?: () => void;
}) {
  const t = useTranslations("infinity.generate");
  const tCommands = useTranslations("infinity.generate.commands");
  const locale = useLocale();
  const language = locale === "en" || locale === "be" ? locale : "ru";
  const canvasId = useInfinityStore((s) => s.canvasId);
  const documentEpoch = useInfinityStore((s) => s.documentEpoch);
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const studioChatBootstrap = useInfinityStore((s) => s.studioChatBootstrap);
  const manager = useInfinityManager();

  const [sessions, setSessions] = useState<ChatSessionDto[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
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
  const [traceStatus, setTraceStatus] = useState<ThinkingStatus>("done");
  const [traceSteps, setTraceSteps] = useState<ThinkingStep[]>([]);
  const [traceStartedAt, setTraceStartedAt] = useState<number | undefined>();
  const [sessionsReady, setSessionsReady] = useState(false);
  const workTokenRef = useRef(0);
  const bootstrapStartedRef = useRef<string | null>(null);
  const prefsBootRef = useRef(false);
  const slidesCountRef = useRef(6);
  const [slidesCount, setSlidesCount] = useState(6);
  const [sessionBrand, setSessionBrand] = useState<string | null>(null);
  const sessionBrandRef = useRef<string | null>(null);
  const styleNameRef = useRef<string | null>(null);
  const pendingBriefTextRef = useRef("");
  const skipQuestionsOnceRef = useRef(false);
  const pendingGenerateRef = useRef<{
    text: string;
    answers: string[];
    sessionId: string;
    replaceLastGeneration?: boolean;
  } | null>(null);
  const republishOfferRef = useRef<{
    signature: string;
    work: {
      id: string;
      title: string;
      description: string | null;
      details: string | null;
    };
  } | null>(null);
  useEffect(() => {
    styleNameRef.current = styleName;
    sessionBrandRef.current = sessionBrand;
  }, [styleName, sessionBrand]);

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
    t,
    tCommands,
  });

  const slashMenuOpen = isSlashMenuOpen(topic);
  const slashFilter = slashQuery(topic);
  const working = busy || isGenerating;
  const outputting = isOutputtingTrace(
    traceStatus,
    traceSteps,
    t("traceGenerate"),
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
    void discardSkeletonPlaceholders(manager);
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

  const { ensureSession, runGenerate, runAnalyze, runMedia } =
    useGenerationPanelRunners({
      canvasId,
      manager,
      language,
      styleName,
      styleNameRef,
      slidesCountRef,
      sessionBrand,
      sessionBrandRef,
      workTokenRef,
      busy,
      isGenerating,
      answers,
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

  useEffect(() => {
    if (working) return;
    const live = useInfinityStore.getState().document;
    if (!live.objects.some((obj) => obj.infinitySkeleton === true)) return;
    void discardSkeletonPlaceholders(manager);
  }, [working, manager, canvasId, documentEpoch]);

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

  const offerRepublishIfChanged = useCallback(async () => {
    if (!canvasId || !manager) return;
    const store = useInfinityStore.getState();
    if (!store.isOwner || !store.isPublic || store.isGenerating) return;
    if (store.document.objects.length === 0) return;
    if (peekPublishChat()) return;
    const state = await getOwnCarouselPublishState({ canvasId });
    if (!state.success || !state.work) return;
    const signature = carouselPublishSignature(manager.snapshot());
    const published = readPublishedCarouselSignature(canvasId);
    if (published === signature) return;
    if (!published) {
      const canvasAt = state.canvasUpdatedAt
        ? Date.parse(state.canvasUpdatedAt)
        : 0;
      const workAt = Date.parse(state.work.updatedAt);
      if (!(canvasAt > workAt + 1500)) {
        writePublishedCarouselSignature(canvasId, signature);
        return;
      }
    }
    if (republishOfferRef.current?.signature === signature) return;
    republishOfferRef.current = { signature, work: state.work };
    store.requestChatOpen();
    const offerId = `republish-${canvasId}`;
    setChatMessages((prev) => [
      ...prev.filter((message) => message.id !== offerId),
      {
        id: offerId,
        role: ChatMessageRole.Assistant,
        content: t("republishAsk"),
        suggestions: [t("republishYes"), t("republishNo")],
        createdAt: new Date().toISOString(),
      },
    ]);
  }, [canvasId, manager, setChatMessages, t]);

  useBusEvent("canvasesChanged", () => {
    void offerRepublishIfChanged();
  });

  useEffect(() => {
    if (!canvasId || !sessionsReady) return;
    void offerRepublishIfChanged();
  }, [canvasId, documentEpoch, offerRepublishIfChanged, sessionsReady]);

  useEffect(() => {
    const startPublishQuestions = () => {
      const pending = peekPublishChat();
      if (!pending || pending.started) return;
      markPublishChatStarted();
      setTopic(pending.draft.defaultTitle);
      setChatMessages((prev) => [
        ...prev,
        {
          id: chatLocalAssistantSkillId(),
          role: ChatMessageRole.Assistant,
          content: t(
            pending.draft.existingId ? "publishAskTitleUpdate" : "publishAskTitle",
            { title: pending.draft.defaultTitle },
          ),
        },
      ]);
    };
    startPublishQuestions();
    return subscribePendingPublish(startPublishQuestions);
  }, [setChatMessages, setTopic, t]);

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
    runMedia: (text, kind) => {
      void (async () => {
        const sessionId = await ensureSession(activeSession);
        if (!sessionId) return;
        const token = ++workTokenRef.current;
        await runMedia(text, kind, sessionId, token);
      })();
    },
  });

  const resolveRepublishAnswer = (label: string) => {
    const offer = republishOfferRef.current;
    if (!offer || !canvasId || !manager) return false;
    const yes =
      label === t("republishYes") || /^(да|yes|так|обнов)/i.test(label);
    const no =
      label === t("republishNo") ||
      /^(нет|no|не|не сейчас|not now)$/i.test(label);
    if (!yes && !no) return false;
    setChatMessages((prev) => [
      ...prev,
      {
        id: chatLocalAnswerId(),
        role: ChatMessageRole.User,
        kind: ChatMessageKind.ClarifyingAnswer,
        content: label,
        createdAt: new Date().toISOString(),
      },
    ]);
    republishOfferRef.current = null;
    if (no) {
      writePublishedCarouselSignature(canvasId, offer.signature);
      return true;
    }
    void (async () => {
      const draft = await buildCarouselPublishDraft({
        manager,
        canvasId,
        title: offer.work.title,
      });
      if ("error" in draft) {
        toast.error(draft.error === "selection" ? t("markItemsFirst") : t("failed"));
        return;
      }
      const result = await publishDraftWork(
        { ...draft, existingId: offer.work.id },
        {
          title: offer.work.title,
          description: offer.work.description ?? "",
          details: offer.work.details ?? "",
        },
      );
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      writePublishedCarouselSignature(
        canvasId,
        carouselPublishSignature(manager.snapshot()),
      );
      const { syncPublishMarks } = await import("@/lib/studio/publish-marks");
      syncPublishMarks(draft.items.map((item) => item.objectId));
      emitPublicFeed();
      toast.success(t("publishUpdated", { title: offer.work.title }));
      setChatMessages((prev) => [
        ...prev,
        {
          id: chatLocalAssistantSkillId(),
          role: ChatMessageRole.Assistant,
          content: t("publishUpdated", { title: offer.work.title }),
        },
      ]);
    })();
    return true;
  };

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
      const raw = (override ?? topic).trim();
      if (raw && resolveRepublishAnswer(raw)) {
        setTopic("");
        return;
      }
      if (override) skipQuestionsOnceRef.current = true;
      return submit(override);
    },
    cancelWork,
    confirmGenerate,
    skipClarifying,
    answerClarifying: (answer) => {
      const label = [
        ...answer.labels.map((item) => item.trim()).filter(Boolean),
        ...(answer.other?.trim() ? [answer.other.trim()] : []),
      ][0];
      if (label && resolveRepublishAnswer(label)) return;
      answerClarifying(answer);
    },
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
