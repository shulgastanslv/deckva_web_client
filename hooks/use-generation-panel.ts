"use client";

import { useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  deleteChatMessage,
  type ChatMessageDto,
  type ChatSessionDto,
} from "@/actions/chat";
import type { AiStyleInfo } from "@/actions/generate-canvas";
import {
  createPersonalStyle,
  togglePersonalStyleFavorite,
  type PersonalStyleDto,
} from "@/actions/personal-styles";
import { useGenerationPanelEffects } from "@/hooks/use-generation-panel-effects";
import type { QuestionAnswer } from "@/components/clarifying-question";
import type { ThinkingStatus, ThinkingStep } from "@/components/thinking-trace";
import { useInfinityManager } from "@/context/infinity-canvas";
import { formatBriefAnswer } from "@/lib/ai/chat-rules";
import {
  normalizeStyleKey,
  displayStyleLabel,
} from "@/lib/studio/ai-style-label";
import {
  applyCommandToPrompt,
  ChatCommandKind,
  isSkillCreatorCommand,
  isSlashMenuOpen,
  localizeBuiltinCommands,
  resolveRunKind,
  skillCreatorCommand,
  slashQuery,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { topicSeed, type LocalChatMessage } from "@/lib/studio/chat-message";
import { createGenerationPanelRunners } from "@/lib/studio/generation-panel-runs";
import {
  applyPanelMessages,
  createPanelChat,
  deletePanelSession,
  loadPanelSession,
  renamePanelSession,
} from "@/lib/studio/generation-panel-sessions";
import { parseSkillFromChat } from "@/lib/studio/parse-skill-from-chat";
import { personalStyleToCommand } from "@/lib/studio/personal-style-command";
import {
  ChatMessageKind,
  ChatMessageRole,
  RunKind,
} from "@/lib/studio/chat-types";
import { useInfinityStore } from "@/store/useInfinityStore";

export function useGenerationPanel(props: {
  onStudioGenerateComplete?: () => void;
}) {
  const t = useTranslations("infinity.generate");
  const tCommands = useTranslations("infinity.generate.commands");
  const locale = useLocale();
  const language = locale === "en" || locale === "be" ? locale : "ru";
  const canvasId = useInfinityStore((s) => s.canvasId);
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const studioChatBootstrap = useInfinityStore((s) => s.studioChatBootstrap);
  const manager = useInfinityManager();

  const [sessions, setSessions] = useState<ChatSessionDto[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<LocalChatMessage[]>([]);
  const [topic, setTopic] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [briefField, setBriefField] = useState<string | null>(null);
  const [awaitingConsent, setAwaitingConsent] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryTitle, setGalleryTitle] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyQuery, setHistoryQuery] = useState("");
  const [renamingSessionId, setRenamingSessionId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState(true);
  const [styles, setStyles] = useState<AiStyleInfo[]>([]);
  const [personalStyles, setPersonalStyles] = useState<PersonalStyleDto[]>([]);
  const [stylesLoading, setStylesLoading] = useState(false);
  const [stylesOpen, setStylesOpen] = useState(false);
  const [stylesQuery, setStylesQuery] = useState("");
  const [styleName, setStyleName] = useState<string | null>(null);
  const [activeCommand, setActiveCommand] = useState<ChatCommand | null>(null);
  const [traceStatus, setTraceStatus] = useState<ThinkingStatus>("done");
  const [traceSteps, setTraceSteps] = useState<ThinkingStep[]>([]);
  const [traceStartedAt, setTraceStartedAt] = useState<number | undefined>();
  const [sessionsReady, setSessionsReady] = useState(false);
  const workTokenRef = useRef(0);
  const bootstrapStartedRef = useRef<string | null>(null);
  const slidesCountRef = useRef(6);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? sessions[0],
    [activeSessionId, sessions],
  );
  const chatTitle = activeSession?.title?.trim() || t("title");

  const localizeStyle = (name: string, label?: string | null) =>
    displayStyleLabel(name, {
      label,
      translate: (key) => (t.has(key) ? t(key) : undefined),
    });

  const localizeStyleHint = (name: string, fallback: string | null) => {
    const key = normalizeStyleKey(name);
    if (t.has(`styleHints.${key}`)) return t(`styleHints.${key}`);
    return fallback;
  };

  const filteredSessions = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    const list = [...sessions].sort((a, b) =>
      (a.title.trim() || t("title")).localeCompare(
        b.title.trim() || t("title"),
        undefined,
        { sensitivity: "base" },
      ),
    );
    if (!q) return list;
    return list.filter((s) => s.title.toLowerCase().includes(q));
  }, [sessions, historyQuery, t]);

  const filteredStyles = useMemo(() => {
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
  }, [styles, stylesQuery, t]);

  const selectedStyle = useMemo(
    () => styles.find((item) => item.name === styleName) ?? null,
    [styles, styleName],
  );

  const builtinCommands = useMemo(
    () => localizeBuiltinCommands((key) => tCommands(key)),
    [tCommands],
  );

  const styleCommands = useMemo<ChatCommand[]>(() => {
    const seen = new Set<string>();
    const out: ChatCommand[] = [];
    for (const style of styles) {
      if (seen.has(style.name)) continue;
      seen.add(style.name);
      out.push({
        id: `style-${style.name}`,
        kind: ChatCommandKind.Style,
        title: localizeStyle(style.name, style.label),
        description: localizeStyleHint(style.name, style.description),
        slash: style.name.replace(/^s_/, ""),
        styleName: style.name,
        runKind: RunKind.Carousel,
      });
    }
    return out;
  }, [styles, t]);

  const personalCommands = useMemo(
    () => personalStyles.map(personalStyleToCommand),
    [personalStyles],
  );

  /** Empty chat: style chips only (media gens live in the canvas toolbar). */
  const emptyStyleIdsRef = useRef<string[] | null>(null);
  const emptyCommands = useMemo(() => {
    if (styleCommands.length === 0) return [];
    if (
      !emptyStyleIdsRef.current ||
      emptyStyleIdsRef.current.some(
        (id) => !styleCommands.some((cmd) => cmd.id === id),
      )
    ) {
      const copy = [...styleCommands];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const a = copy[i]!;
        copy[i] = copy[j]!;
        copy[j] = a;
      }
      emptyStyleIdsRef.current = copy
        .slice(0, Math.min(8, copy.length))
        .map((cmd) => cmd.id);
    }
    const ids = emptyStyleIdsRef.current;
    return ids
      .map((id) => styleCommands.find((cmd) => cmd.id === id))
      .filter((cmd): cmd is ChatCommand => Boolean(cmd));
  }, [styleCommands]);

  /** Explore slash tab: commands first, then unique catalog styles (no repeats). */
  const exploreCommands = useMemo(
    () => [...builtinCommands, ...styleCommands],
    [builtinCommands, styleCommands],
  );

  const favoriteCommands = useMemo(
    () => personalCommands.filter((cmd) => cmd.favorite),
    [personalCommands],
  );

  const slashMenuOpen = isSlashMenuOpen(topic);
  const slashFilter = slashQuery(topic);
  const working = busy || isGenerating;
  const outputting =
    traceStatus === "running" &&
    traceSteps.some(
      (step) =>
        step.status === "running" && step.label === t("traceGenerate"),
    );

  const applyMessages = (rows: ChatMessageDto[]) => {
    applyPanelMessages(rows, setChatMessages);
  };

  const beginTrace = (steps: ThinkingStep[]) => {
    setTraceSteps(steps);
    setTraceStatus("running");
    setTraceStartedAt(Date.now());
  };

  const endTrace = (status: ThinkingStatus) => {
    setTraceStatus(status);
    setTraceSteps((prev) =>
      prev.map((step, i) =>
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
      ),
    );
  };

  const cancelWork = () => {
    workTokenRef.current += 1;
    setBusy(false);
    useInfinityStore.getState().setGenerating(false);
    endTrace("cancelled");
    toast.message(t("cancelled"));
  };

  const askConsent = () => {
    setAwaitingConsent(true);
    endTrace("done");
  };

  const { ensureSession, runGenerate, runAnalyze, runMedia } =
    createGenerationPanelRunners({
      canvasId,
      manager,
      language,
      styleName,
      slidesCountRef,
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

  const composePrompt = (raw: string) => {
    const text = raw.trim();
    const template = activeCommand?.promptTemplate?.trim();
    if (!template) return text;
    if (!text) return template;
    return `${template}\n\n${text}`;
  };

  const pickCommand = (command: ChatCommand) => {
    setActiveCommand(command);
    if (command.styleName) {
      // Keep exact server id (`s_quiz`); never send mood/display labels.
      setStyleName(command.styleName.trim() || null);
    }
    if (command.kind === ChatCommandKind.Carousel && !command.styleName) {
      setStyleName(null);
    }
    setTopic(applyCommandToPrompt(topic));
    setStylesOpen(false);
    setStylesQuery("");
  };

  const toggleFavorite = async (personalId: string) => {
    const result = await togglePersonalStyleFavorite({ id: personalId });
    if (result.success === false) {
      toast.error(result.error);
      return;
    }
    setPersonalStyles((prev) =>
      prev.map((row) => (row.id === personalId ? result.style : row)),
    );
  };

  const runSkillCreator = async (text: string) => {
    setBusy(true);
    beginTrace([{ label: t("traceMedia"), status: "running" }]);
    try {
      const draft = parseSkillFromChat(text);
      const result = await createPersonalStyle({
        name: draft.name,
        description: draft.description,
        prompt: draft.prompt,
        kind: draft.kind,
        favorite: false,
      });
      if (result.success === false) {
        endTrace("error");
        toast.error(result.error);
        return;
      }
      setPersonalStyles((prev) => [result.style, ...prev]);
      setChatMessages((prev) => [
        ...prev.filter((m) => !m.id.startsWith("local-user-")),
        {
          id: `local-user-${Date.now()}`,
          role: ChatMessageRole.User,
          content: text,
        },
        {
          id: `local-skill-${result.style.id}`,
          role: ChatMessageRole.Assistant,
          content: t("skillCreated", { name: result.style.name }),
        },
      ]);
      pickCommand(personalStyleToCommand(result.style));
      endTrace("done");
      toast.success(tCommands("created"));
    } catch (error) {
      endTrace("error");
      toast.error(error instanceof Error ? error.message : t("failed"));
    } finally {
      setBusy(false);
    }
  };

  const startSkillCreator = () => {
    setActiveCommand(
      skillCreatorCommand(tCommands("skillCreator"), tCommands("skillCreatorHint")),
    );
    setTopic(applyCommandToPrompt(topic));
  };

  const submit = async () => {
    if (slashMenuOpen) return;
    const raw = topic.trim();
    if (raw.length < 2 || busy || isGenerating) return;
    const text = composePrompt(raw);
    setTopic("");
    setAnswers([]);
    setBriefField(null);
    setAwaitingConsent(false);

    if (isSkillCreatorCommand(activeCommand)) {
      await runSkillCreator(text);
      return;
    }

    setChatMessages((prev) => [
      ...prev.filter((m) => !m.id.startsWith("local-user-")),
      {
        id: `local-user-${Date.now()}`,
        role: ChatMessageRole.User,
        content: text,
      },
    ]);
    const sessionId = await ensureSession(activeSession);
    if (!sessionId) return;
    const runKind = resolveRunKind(activeCommand);
    if (runKind === RunKind.Image || runKind === RunKind.Video) {
      const token = ++workTokenRef.current;
      await runMedia(text, runKind, sessionId, token);
      return;
    }
    if (thinking) {
      await runAnalyze(text, activeSession, []);
      return;
    }
    setAwaitingConsent(true);
  };

  const confirmGenerate = () => {
    const seed = topicSeed(topic, chatMessages, "");
    if (!activeSession || seed.length < 2) return;
    setAwaitingConsent(false);
    const token = ++workTokenRef.current;
    void runGenerate(seed, answers, activeSession.id, token);
  };

  const answerClarifying = (answer: QuestionAnswer) => {
    const label = [
      ...answer.labels.map((l) => l.trim()).filter(Boolean),
      ...(answer.other?.trim() ? [answer.other.trim()] : []),
    ][0];
    if (!label) return;
    const formatted = formatBriefAnswer(briefField, label);
    const next = answers.includes(formatted) ? answers : [...answers, formatted];
    setAnswers(next);
    setAwaitingConsent(false);
    const seed = topicSeed(topic, chatMessages, label);
    if (!thinking) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `local-answer-${Date.now()}`,
          role: ChatMessageRole.User,
          kind: ChatMessageKind.ClarifyingAnswer,
          content: label,
        },
      ]);
      askConsent();
      return;
    }
    void runAnalyze(seed, activeSession, next, {
      userContent: label,
      clarifyingAnswer: true,
    });
  };

  const removeMessage = async (messageId: string, andAfter: boolean) => {
    const localOnly =
      messageId.startsWith("local-") || messageId.startsWith("finish-");
    if (!localOnly) {
      const result = await deleteChatMessage({ messageId, andAfter });
      if (result.success === false) {
        toast.error(result.error);
        return false;
      }
    }
    setChatMessages((prev) => {
      const index = prev.findIndex((m) => m.id === messageId);
      if (index < 0) return prev;
      return andAfter ? prev.slice(0, index) : prev.filter((m) => m.id !== messageId);
    });
    return true;
  };

  const editMessage = async (item: LocalChatMessage) => {
    if (item.role !== ChatMessageRole.User) return;
    const ok = await removeMessage(item.id, true);
    if (!ok) return;
    setTopic(item.content);
    setAnswers([]);
    setBriefField(null);
  };

  const resetThread = () => {
    setChatMessages([]);
    setAnswers([]);
    setAwaitingConsent(false);
    setTopic("");
    setTraceSteps([]);
    setTraceStatus("done");
  };

  const loadSession = async (sessionId: string) => {
    await loadPanelSession(
      sessionId,
      setActiveSessionId,
      setChatMessages,
      setAnswers,
      setBriefField,
      setAwaitingConsent,
      setTraceSteps,
      setTraceStatus,
    );
  };

  const createNewChat = async () => {
    if (!canvasId) return;
    await createPanelChat(
      canvasId,
      setSessions,
      setActiveSessionId,
      resetThread,
    );
  };

  const finishRename = async (sessionId: string, fallbackTitle: string) => {
    await renamePanelSession(
      sessionId,
      renameDraft,
      fallbackTitle,
      setRenamingSessionId,
      setSessions,
    );
  };

  const deleteSession = async (sessionId: string) => {
    await deletePanelSession(
      sessionId,
      activeSessionId,
      setSessions,
      setActiveSessionId,
      resetThread,
      (id) => void loadSession(id),
    );
  };

  const pickStyle = (next: string | null) => {
    setStyleName(next);
    if (next == null) {
      setActiveCommand((cmd) =>
        cmd?.kind === ChatCommandKind.Style ||
        cmd?.kind === ChatCommandKind.Personal
          ? null
          : cmd,
      );
    }
    setStylesOpen(false);
    setStylesQuery("");
  };

  const openGallery = (urls: string[], index: number, title: string) => {
    setGalleryUrls(urls);
    setGalleryIndex(index);
    setGalleryTitle(title);
    setGalleryOpen(true);
  };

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
    runAnalyze: (text) => {
      void runAnalyze(text, activeSession);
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
    toggleFavorite,
    submit,
    cancelWork,
    confirmGenerate,
    answerClarifying,
    askConsent,
    editMessage,
    removeMessage,
    openGallery,
    startSkillCreator,
    galleryOpen,
    setGalleryOpen,
    galleryUrls,
    galleryIndex,
    galleryTitle,
    dismissConsent: () => setAwaitingConsent(false),
    t,
  };
}