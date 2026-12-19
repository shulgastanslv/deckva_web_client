"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
import { discardSkeletonPlaceholders } from "@/lib/infinity/discard-skeleton-placeholders";
import {
  snapshotSelectedObject,
  withSelectedObjectPrompt,
} from "@/lib/infinity/selected-object";
import {
  normalizeStyleKey,
  displayStyleLabel,
} from "@/lib/studio/ai-style-label";
import {
  aiStylesToCommands,
  pickRandomCommands,
} from "@/lib/studio/ai-style-command";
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
import {
  chatLocalAnswerId,
  chatLocalSkillId,
  chatLocalUserId,
  isLocalChatMessageId,
  isLocalUserChatMessageId,
} from "@/lib/keys";
import { topicSeed, type LocalChatMessage } from "@/lib/studio/chat-message";
import { clipPipelineTopic } from "@/lib/studio/generation-pipeline";
import { createGenerationPanelRunners } from "@/lib/studio/generation-panel-runs";
import {
  findChipTheme,
  localizeChipTheme,
  themesForStyleChip,
} from "@/lib/studio/style-chip-themes";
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
  isNoBrandAnswer,
  parseSlidesCountAnswer,
  readGenerationPrefs,
  writeGenerationPrefs,
} from "@/lib/studio/generation-prefs";
import {
  ChatMessageKind,
  ChatMessageRole,
  PersonalStyleKind,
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
  const [themeId, setThemeId] = useState<string | null>(null);
  const themeIdRef = useRef<string | null>(null);
  themeIdRef.current = themeId;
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
  const [prefsReady, setPrefsReady] = useState(false);
  const [saveSkillOpen, setSaveSkillOpen] = useState(false);
  const pendingBriefTextRef = useRef("");
  const skipQuestionsOnceRef = useRef(false);
  const pendingGenerateRef = useRef<{
    text: string;
    answers: string[];
    sessionId: string;
    replaceLastGeneration?: boolean;
  } | null>(null);
  styleNameRef.current = styleName;
  sessionBrandRef.current = sessionBrand;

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

  const styleCommands = useMemo<ChatCommand[]>(
    () =>
      aiStylesToCommands(styles, {
        localizeStyle,
        localizeHint: localizeStyleHint,
      }),
    // localize helpers close over `t`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [styles, t],
  );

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
      emptyStyleIdsRef.current = pickRandomCommands(styleCommands, 8).map(
        (cmd) => cmd.id,
      );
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
    void discardSkeletonPlaceholders(manager);
  };

  const selectedNow = () =>
    manager ? snapshotSelectedObject(manager) : null;

  const generationAnswers = (base: string[]) => {
    const cleaned = base.filter(
      (item) => !/^(slides[_-]?count|brand)\s*=/i.test(item.trim()),
    );
    const params = [
      `slides_count=${slidesCountRef.current}`,
      `brand=${sessionBrandRef.current?.trim() || "none"}`,
    ];
    return [...cleaned.slice(-(12 - params.length)), ...params];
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
    createGenerationPanelRunners({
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

  const composePrompt = (raw: string) => {
    const text = raw.trim();
    const template = activeCommand?.promptTemplate?.trim();
    const withTemplate = !template
      ? text
      : !text
        ? template
        : `${template}\n\n${text}`;
    const theme = findChipTheme(styleNameRef.current, themeIdRef.current);
    if (!theme) return withTemplate;
    return `${withTemplate}\n\n${localizeChipTheme(theme, language, "prompt")}`;
  };

  const pickCommand = (command: ChatCommand, asDefault = false) => {
    setActiveCommand(command);
    if (command.styleName) {
      // Keep exact server id (`s_quiz`); never send mood/display labels.
      const nextStyle = command.styleName.trim() || null;
      styleNameRef.current = nextStyle;
      setStyleName(nextStyle);
      const nextThemes = themesForStyleChip(nextStyle);
      const prefs = readGenerationPrefs();
      const keep =
        prefs.themeId && nextThemes.some((theme) => theme.id === prefs.themeId)
          ? prefs.themeId
          : (nextThemes[0]?.id ?? null);
      themeIdRef.current = keep;
      setThemeId(keep);
      writeGenerationPrefs({ themeId: keep, styleName: nextStyle });
    }
    if (command.kind === ChatCommandKind.Carousel && !command.styleName) {
      styleNameRef.current = null;
      setStyleName(null);
      themeIdRef.current = null;
      setThemeId(null);
    }
    setTopic(applyCommandToPrompt(topic));
    setStylesOpen(false);
    setStylesQuery("");
    if (asDefault && command.personalId) {
      writeGenerationPrefs({ defaultSkillId: command.personalId });
    }
    if (typeof command.slidesCount === "number") {
      updateSlidesPref(command.slidesCount);
    }
    if (command.personalId) {
      updateBrandPref(command.brandHandle ?? null);
    }
  };

  const applyBriefAnswerSideEffects = (field: string | null, label: string) => {
    const key = field?.trim().toLowerCase() ?? "";
    if (key === "slides_count" || key === "slides-count") {
      const count = parseSlidesCountAnswer(label);
      if (count != null) {
        slidesCountRef.current = count;
        setSlidesCount(count);
        writeGenerationPrefs({ slidesCount: count });
      }
      return;
    }
    if (key === "brand") {
      if (isNoBrandAnswer(label)) {
        sessionBrandRef.current = null;
        setSessionBrand(null);
        writeGenerationPrefs({ brandHandle: null });
        return;
      }
      const handle = label.trim().slice(0, 80);
      sessionBrandRef.current = handle;
      setSessionBrand(handle);
      writeGenerationPrefs({ brandHandle: handle });
    }
  };

  const applyPanelSkill = (skillId: string | null) => {
    writeGenerationPrefs({ defaultSkillId: skillId });
    if (!skillId) {
      setActiveCommand((cmd) =>
        cmd?.kind === ChatCommandKind.Personal ? null : cmd,
      );
      return;
    }
    const found = personalStyles.find((row) => row.id === skillId);
    if (!found) return;
    pickCommand(personalStyleToCommand(found), true);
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
        slidesCount: slidesCountRef.current,
        brandHandle: sessionBrandRef.current,
        favorite: false,
      });
      if (result.success === false) {
        endTrace("error");
        toast.error(result.error);
        return;
      }
      setPersonalStyles((prev) => [result.style, ...prev]);
      setChatMessages((prev) => [
        ...prev.filter((m) => !isLocalUserChatMessageId(m.id)),
        {
          id: chatLocalUserId(),
          role: ChatMessageRole.User,
          content: text,
        },
        {
          id: chatLocalSkillId(result.style.id),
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

  const startCarouselOrMedia = async (text: string) => {
    setChatMessages((prev) => [
      ...prev.filter((m) => !isLocalUserChatMessageId(m.id)),
      {
        id: chatLocalUserId(),
        role: ChatMessageRole.User,
        content: text,
        createdAt: new Date().toISOString(),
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
    pendingBriefTextRef.current = text;
    const skipOnce = skipQuestionsOnceRef.current;
    skipQuestionsOnceRef.current = false;
    if (thinking && !skipOnce) {
      await runAnalyze(
        text,
        activeSession?.id ? activeSession : ({ id: sessionId } as ChatSessionDto),
        [],
      );
      return;
    }
    if (skipOnce) {
      await runAnalyze(
        text,
        activeSession?.id ? activeSession : ({ id: sessionId } as ChatSessionDto),
        [],
        { skipQuestions: true },
      );
      return;
    }
    const token = ++workTokenRef.current;
    await runGenerate(text, generationAnswers([]), sessionId, token);
  };

  const submit = async (override?: string) => {
    if (slashMenuOpen && override == null) return;
    const raw = (override ?? topic).trim();
    if (busy || isGenerating) return;
    if (raw.length < 2) {
      const existing = clipPipelineTopic(
        topicSeed(pendingBriefTextRef.current, chatMessages, ""),
      );
      if (existing.length >= 2) return;
      toast.error(t.has("topicRequired") ? t("topicRequired") : t("failed"));
      return;
    }
    const text = withSelectedObjectPrompt(composePrompt(raw), selectedNow());
    setAnswers([]);
    setBriefField(null);
    setAwaitingConsent(false);

    if (isSkillCreatorCommand(activeCommand)) {
      setTopic("");
      await runSkillCreator(text);
      return;
    }

    const runKind = resolveRunKind(activeCommand);
    if (runKind === RunKind.Image || runKind === RunKind.Video) {
      setTopic("");
      await startCarouselOrMedia(text);
      return;
    }

    const hasGeneratedOutput = chatMessages.some(
      (m) =>
        m.role === ChatMessageRole.Generation ||
        m.kind === ChatMessageKind.Finish ||
        m.kind === ChatMessageKind.Media,
    );
    setTopic("");
    if (selectedNow() && hasGeneratedOutput) {
      sendFollowUp(raw);
      return;
    }
    await startCarouselOrMedia(text);
  };

  const confirmGenerate = () => {
    const pending = pendingGenerateRef.current;
    const seed = clipPipelineTopic(
      topicSeed(
        pending?.text || pendingBriefTextRef.current || topic,
        chatMessages,
        "",
      ),
    );
    const sessionId = pending?.sessionId ?? activeSession?.id;
    if (!sessionId || seed.length < 2) return;
    const template = activeCommand?.promptTemplate?.trim();
    const withTemplate =
      template && !seed.startsWith(template) ? `${template}\n\n${seed}` : seed;
    const text = withSelectedObjectPrompt(withTemplate, selectedNow());
    setAwaitingConsent(false);
    pendingGenerateRef.current = null;
    const token = ++workTokenRef.current;
    void runGenerate(
      text,
      generationAnswers(pending?.answers ?? answers),
      sessionId,
      token,
      pending?.replaceLastGeneration ?? false,
    );
  };

  const skipClarifying = (nextAnswers = answers) => {
    if (busy || isGenerating) return;
    const seed = clipPipelineTopic(
      topicSeed(
        pendingBriefTextRef.current || topic,
        chatMessages,
        "",
      ),
    );
    const sessionId = activeSession?.id;
    if (!sessionId || seed.length < 2) return;
    setBriefField(null);
    setAwaitingConsent(false);
    const token = ++workTokenRef.current;
    void runGenerate(seed, generationAnswers(nextAnswers), sessionId, token);
  };

  const answerClarifying = (answer: QuestionAnswer) => {
    const label = [
      ...answer.labels.map((l) => l.trim()).filter(Boolean),
      ...(answer.other?.trim() ? [answer.other.trim()] : []),
    ][0];
    if (!label) return;
    applyBriefAnswerSideEffects(briefField, label);
    const formatted = formatBriefAnswer(briefField, label);
    const next = answers.includes(formatted) ? answers : [...answers, formatted];
    setAnswers(next);
    setAwaitingConsent(false);
    const seed = clipPipelineTopic(
      topicSeed(
        pendingBriefTextRef.current || topic,
        chatMessages,
        label,
      ),
    );
    if (!thinking) {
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
      skipClarifying(next);
      return;
    }
    void runAnalyze(seed, activeSession, next, {
      userContent: label,
      clarifyingAnswer: true,
    });
  };

  const removeMessage = async (messageId: string, andAfter: boolean) => {
    const localOnly =
      isLocalChatMessageId(messageId);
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

  const lastUserPrompt = (from?: LocalChatMessage) => {
    if (from?.role === ChatMessageRole.User && from.content.trim()) {
      return from.content;
    }
    if (from?.topic?.trim()) return from.topic;
    return topicSeed("", chatMessages, "");
  };

  const editMessage = async (item: LocalChatMessage) => {
    if (item.role === ChatMessageRole.User) {
      const ok = await removeMessage(item.id, true);
      if (!ok) return;
      setTopic(item.content);
      setAnswers([]);
      setBriefField(null);
      return;
    }
    const prompt = lastUserPrompt(item);
    if (prompt) setTopic(prompt);
  };

  const regenerateMessage = (item: LocalChatMessage) => {
    const prompt = lastUserPrompt(item);
    if (prompt.trim().length < 2 || busy || isGenerating) return;
    const sessionId = activeSession?.id;
    if (!sessionId) {
      void submit(prompt);
      return;
    }
    const run = () => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: chatLocalUserId(),
          role: ChatMessageRole.User,
          content: t("regenerateNow"),
          createdAt: new Date().toISOString(),
        },
      ]);
      const token = ++workTokenRef.current;
      void runGenerate(
        clipPipelineTopic(prompt),
        generationAnswers(answers),
        sessionId,
        token,
        true,
      );
    };
    run();
  };

  const sendFollowUp = (text: string) => {
    const next = text.trim();
    if (next.length < 2 || busy || isGenerating) return;
    const selected = selectedNow();
    const seed = withSelectedObjectPrompt(
      `${topicSeed(topic, chatMessages, "")}\n\nRevise the existing carousel: ${next}`,
      selected,
    );
    const sessionId = activeSession?.id;
    if (!sessionId || seed.length < 2) {
      void submit(next);
      return;
    }
    const detail = `refine=${next}`.slice(0, 240);
    const nextAnswers = answers.includes(detail) ? answers : [...answers, detail];
    const run = () => {
      setAnswers(nextAnswers);
      setChatMessages((prev) => [
        ...prev,
        {
          id: chatLocalUserId(),
          role: ChatMessageRole.User,
          content: next,
          createdAt: new Date().toISOString(),
        },
      ]);
      const token = ++workTokenRef.current;
      void runGenerate(
        clipPipelineTopic(seed),
        generationAnswers(nextAnswers),
        sessionId,
        token,
        true,
      );
    };
    run();
  };

  const saveBriefAsSkill = async () => {
    const seed = topicSeed(topic, chatMessages, "");
    if (seed.length < 2) {
      toast.error(t("failed"));
      return;
    }
    const name = seed.slice(0, 48).trim() || t("title");
    const lines = [
      seed,
      ...answers.map((a) => a.trim()).filter(Boolean),
      sessionBrand ? `brand=${sessionBrand}` : "",
      `slides_count=${slidesCountRef.current}`,
    ].filter(Boolean);
    const result = await createPersonalStyle({
      name,
      description: t("saveSkillHint"),
      prompt: lines.join("\n"),
      kind: PersonalStyleKind.Carousel,
      styleName: styleName,
      slidesCount: slidesCountRef.current,
      brandHandle: sessionBrand,
      favorite: true,
    });
    if (result.success === false) {
      toast.error(result.error);
      return;
    }
    setPersonalStyles((prev) => [result.style, ...prev]);
    const command = personalStyleToCommand(result.style);
    pickCommand(command, true);
    setSaveSkillOpen(false);
    toast.success(t("skillCreated", { name: result.style.name }));
  };

  const setDefaultSkillId = (personalId: string | null) => {
    writeGenerationPrefs({ defaultSkillId: personalId });
    if (!personalId) {
      setActiveCommand(null);
      return;
    }
    const found = personalCommands.find((cmd) => cmd.personalId === personalId);
    if (found) pickCommand(found, true);
  };

  const updateSlidesPref = (count: number) => {
    slidesCountRef.current = count;
    setSlidesCount(count);
    writeGenerationPrefs({ slidesCount: count });
  };

  const updateBrandPref = (handle: string | null) => {
    const next = handle?.trim() ? handle.trim().slice(0, 80) : null;
    sessionBrandRef.current = next;
    setSessionBrand(next);
    writeGenerationPrefs({ brandHandle: next });
  };

  const resetThread = () => {
    setChatMessages([]);
    setAnswers([]);
    setAwaitingConsent(false);
    setTopic("");
    setTraceSteps([]);
    setTraceStatus("done");
    pendingBriefTextRef.current = "";
    pendingGenerateRef.current = null;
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
    styleNameRef.current = next;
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
    setPrefsReady(true);
  }, []);

  useEffect(() => {
    const count = studioChatBootstrap?.slidesCount;
    if (!count) return;
    slidesCountRef.current = count;
    setSlidesCount(count);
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
    runGenerate: (text, sessionId) => {
      const token = ++workTokenRef.current;
      void runGenerate(text, [], sessionId, token);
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
    themeId,
    setThemeId: (next: string | null) => {
      themeIdRef.current = next;
      setThemeId(next);
      writeGenerationPrefs({ themeId: next, styleName });
    },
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