"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  createChatSession,
  deleteChatMessage,
  deleteChatSession,
  listChatMessages,
  listChatSessions,
  renameChatSession,
  type ChatMessageDto,
  type ChatSessionDto,
} from "@/actions/chat";
import {
  analyzeChatTopic,
  generateChatCarousel,
} from "@/actions/chat-generate";
import { listAiStyles, type AiStyleInfo } from "@/actions/generate-canvas";
import {
  ClarifyingQuestion,
  type QuestionAnswer,
} from "@/components/clarifying-question";
import { ImageGalleryPreview } from "@/components/export/image-gallery-preview";
import { playSound } from "@/components/effects/ui-sounds";
import {
  ThinkingTrace,
  type ThinkingStatus,
  type ThinkingStep,
} from "@/components/thinking-trace";
import { Button } from "@/components/ui/button";
import { controlSize } from "@/components/ui/control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { BrushIcon as Brush } from "@/components/icons/brush";
import { CameraIcon as Camera } from "@/components/icons/camera";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { FilmIcon as Film } from "@/components/icons/film";
import { FrameIcon as Frame } from "@/components/icons/frame";
import { ImagesIcon as Images } from "@/components/icons/images";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { LightbulbIcon as Lightbulb } from "@/components/icons/lightbulb";
import { MessageSquarePlusIcon as MessageSquarePlus } from "@/components/icons/message-square-plus";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { PaletteIcon as Palette } from "@/components/icons/palette";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { PlayIcon as Play } from "@/components/icons/play";
import { SearchIcon as Search } from "@/components/icons/search";
import { ShapesIcon as Shapes } from "@/components/icons/shapes";
import { ShoppingBagIcon as ShoppingBag } from "@/components/icons/shopping-bag";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { TypeIcon as Type } from "@/components/icons/type";
import { WandIcon as Wand } from "@/components/icons/wand";
import { XIcon as X } from "@/components/icons/x";
import type { IconProps } from "@/components/icons/icon-base";
import { useInfinityManager } from "@/context/infinity-canvas";
import { rulesFromAnswers } from "@/lib/ai/chat-rules";
import {
  normalizeStyleKey,
  titleCaseStyleLabel,
} from "@/lib/studio/ai-style-label";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";
import type { ComponentType } from "react";

type StyleChipIcon = ComponentType<IconProps>;

const STYLE_CHIP_VISUALS: { Icon: StyleChipIcon; tone: string }[] = [
  { Icon: Play, tone: "text-violet-500" },
  { Icon: Images, tone: "text-sky-500" },
  { Icon: Layers, tone: "text-amber-500" },
  { Icon: ShoppingBag, tone: "text-pink-500" },
  { Icon: Palette, tone: "text-emerald-500" },
  { Icon: Film, tone: "text-purple-500" },
  { Icon: Camera, tone: "text-cyan-500" },
  { Icon: Wand, tone: "text-rose-500" },
  { Icon: Brush, tone: "text-orange-500" },
  { Icon: Type, tone: "text-indigo-500" },
  { Icon: Frame, tone: "text-teal-500" },
  { Icon: Shapes, tone: "text-fuchsia-500" },
];

function styleChipVisual(index: number) {
  return STYLE_CHIP_VISUALS[index % STYLE_CHIP_VISUALS.length]!;
}

function chunkStyleCloud<T>(items: T[]): T[][] {
  const pattern = [1, 2, 1, 2, 1];
  const rows: T[][] = [];
  let cursor = 0;
  for (const size of pattern) {
    if (cursor >= items.length) break;
    rows.push(items.slice(cursor, cursor + size));
    cursor += size;
  }
  if (cursor < items.length) {
    rows.push(items.slice(cursor));
  }
  return rows;
}

/** At most one clarifying round, then the consent card. */
const MAX_CLARIFY = 1;

type LocalMessage = {
  id: string;
  role: "user" | "assistant" | "generation" | "system";
  content: string;
  suggestions?: string[];
  previewUrls?: string[];
  kind?: "clarifying_answer" | "finish";
  answer?: QuestionAnswer | null;
};

function freshSuggestions(
  suggestions: string[] | undefined,
  taken: readonly string[],
): string[] {
  const used = new Set(taken.map((a) => a.trim().toLowerCase()).filter(Boolean));
  return (suggestions ?? [])
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !used.has(s.toLowerCase()))
    .slice(0, 3);
}

function dtoToLocal(row: ChatMessageDto): LocalMessage {
  const meta =
    row.meta && typeof row.meta === "object" && !Array.isArray(row.meta)
      ? (row.meta as Record<string, unknown>)
      : {};
  const historyItem =
    meta.historyItem && typeof meta.historyItem === "object"
      ? (meta.historyItem as { previewUrls?: unknown })
      : null;
  const kind =
    meta.kind === "clarifying_answer" || meta.kind === "finish"
      ? meta.kind
      : undefined;
  return {
    id: row.id,
    role:
      row.role === "assistant" ||
      row.role === "generation" ||
      row.role === "system"
        ? row.role
        : "user",
    content: row.content,
    kind,
    suggestions: Array.isArray(meta.suggestions)
      ? meta.suggestions
          .filter((s): s is string => typeof s === "string")
          .slice(0, 3)
      : undefined,
    previewUrls: Array.isArray(historyItem?.previewUrls)
      ? historyItem.previewUrls.filter(
          (u): u is string => typeof u === "string",
        )
      : Array.isArray(meta.previewUrls)
        ? meta.previewUrls.filter((u): u is string => typeof u === "string")
        : undefined,
  };
}

function answerFromFollowUp(
  messages: LocalMessage[],
  index: number,
): QuestionAnswer | null {
  const next = messages[index + 1];
  if (!next || next.role !== "user") return null;
  if (next.kind !== "clarifying_answer") return null;
  return { ids: [], labels: [next.content] };
}

function topicSeed(topic: string, messages: LocalMessage[], fallback: string) {
  return (
    topic.trim() ||
    messages.find((m) => m.role === "user")?.content ||
    fallback
  );
}

export function InfinityGenerationPanel({
  className,
  onClose,
  variant = "sidebar",
  onStudioGenerateComplete,
}: {
  className?: string;
  onClose?: () => void;
  /** fullscreen = dedicated /studio/chat page. */
  variant?: "sidebar" | "fullscreen";
  /** Fired after studio bootstrap generate finishes (navigate to editor). */
  onStudioGenerateComplete?: () => void;
}) {
  const t = useTranslations("infinity.generate");
  const locale = useLocale();
  const language = locale === "en" || locale === "be" ? locale : "ru";
  const canvasId = useInfinityStore((s) => s.canvasId);
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const studioChatBootstrap = useInfinityStore((s) => s.studioChatBootstrap);
  const manager = useInfinityManager();

  const [sessions, setSessions] = useState<ChatSessionDto[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<LocalMessage[]>([]);
  const [topic, setTopic] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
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
  const [stylesLoading, setStylesLoading] = useState(false);
  const [stylesOpen, setStylesOpen] = useState(false);
  const [stylesQuery, setStylesQuery] = useState("");
  const [styleName, setStyleName] = useState<string | null>(null);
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

  const localizeStyle = (name: string) => {
    const key = normalizeStyleKey(name);
    if (t.has(`styleLabels.${key}`)) return t(`styleLabels.${key}`);
    return titleCaseStyleLabel(name);
  };

  const localizeStyleHint = (name: string, fallback: string | null) => {
    const key = normalizeStyleKey(name);
    if (t.has(`styleHints.${key}`)) return t(`styleHints.${key}`);
    return fallback;
  };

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

  const ensureSession = async (): Promise<string | null> => {
    if (!canvasId) return null;
    if (activeSession?.id) return activeSession.id;
    const created = await createChatSession({ canvasId });
    if (created.success === false) {
      toast.error(created.error);
      return null;
    }
    setSessions((prev) => [created.session, ...prev]);
    setActiveSessionId(created.session.id);
    useInfinityStore.getState().createChat();
    return created.session.id;
  };

  const applyMessages = (rows: ChatMessageDto[]) => {
    setChatMessages(rows.map(dtoToLocal));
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

  const isStale = (token: number) => token !== workTokenRef.current;

  useEffect(() => {
    let cancelled = false;
    setStylesLoading(true);
    void listAiStyles()
      .then((result) => {
        if (cancelled || result.success === false) return;
        setStyles(result.styles);
      })
      .finally(() => {
        if (!cancelled) setStylesLoading(false);
      });
    return () => {
      cancelled = true;
    };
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
      if (!cancelled && msgs.success) applyMessages(msgs.messages);
      if (!cancelled) setSessionsReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [canvasId]);

  useEffect(() => {
    if (studioChatBootstrap?.styleName) {
      setStyleName(studioChatBootstrap.styleName);
    }
    if (studioChatBootstrap?.slidesCount) {
      slidesCountRef.current = studioChatBootstrap.slidesCount;
    }
  }, [studioChatBootstrap]);

  const loadSession = async (sessionId: string) => {
    setActiveSessionId(sessionId);
    const msgs = await listChatMessages({ sessionId });
    if (msgs.success === false) {
      toast.error(msgs.error);
      return;
    }
    applyMessages(msgs.messages);
    setAnswers([]);
    setAwaitingConsent(false);
    setTraceSteps([]);
    setTraceStatus("done");
  };

  const askConsent = () => {
    setAwaitingConsent(true);
    endTrace("done");
  };

  const confirmGenerate = () => {
    const seed = topicSeed(topic, chatMessages, "");
    if (!activeSession || seed.length < 2) return;
    setAwaitingConsent(false);
    const token = ++workTokenRef.current;
    void runGenerate(seed, answers, activeSession.id, token);
  };

  const reloadBoard = async () => {
    if (!canvasId) return null;
    const { getCanvas } = await import("@/actions/canvas");
    const canvas = await getCanvas(canvasId);
    if (!canvas.success) return null;
    const { isInfinityDocument, emptyInfinityDocument } =
      await import("@/lib/infinity/types");
    const doc = isInfinityDocument(canvas.canvasJSON)
      ? canvas.canvasJSON
      : emptyInfinityDocument();
    useInfinityStore.getState().setDocument(doc, false);
    useInfinityStore.getState().markClean();
    if (manager) await manager.loadDocument(doc);
    return doc;
  };

  /** Flush local board so server merge appends onto the latest frames. */
  const flushBoardBeforeGenerate = async () => {
    if (!canvasId || !manager) return;
    const store = useInfinityStore.getState();
    try {
      const { saveCanvas } = await import("@/actions/canvas");
      const canvasJSON = manager.snapshot() ?? store.document;
      if (!canvasJSON?.objects?.length) return;
      const saved = await saveCanvas({
        id: canvasId,
        canvasJSON,
        title: store.canvasTitle,
        isPublic: store.isPublic,
      });
      if (saved.success) {
        useInfinityStore.setState({ document: canvasJSON, isDirty: false });
      }
    } catch {
      /* best-effort — generate still merges whatever is in DB */
    }
  };

  /** Generate with user chip answers only (never model question text). */
  const runGenerate = async (
    text: string,
    nextAnswers: string[],
    sessionId: string,
    token = workTokenRef.current,
  ) => {
    if (!canvasId) return;
    setBusy(true);
    useInfinityStore.getState().setGenerating(true);
    beginTrace([
      { label: t("tracePrepare"), status: "done" },
      { label: t("traceGenerate"), status: "running" },
    ]);
    try {
      await flushBoardBeforeGenerate();
      if (isStale(token)) return;

      const result = await generateChatCarousel({
        canvasId,
        sessionId,
        topic: text,
        language,
        questions: rulesFromAnswers(nextAnswers),
        slidesCount: slidesCountRef.current,
        styleName,
      });
      if (isStale(token)) return;
      if (result.success === false) {
        endTrace("error");
        toast.error(result.error);
        // Failed / empty generate: drop dashed placeholder frames from the board.
        await reloadBoard();
        return;
      }

      useInfinityStore.getState().prependGeneration(result.historyItem);
      useInfinityStore.getState().setTitle(result.title);

      setChatMessages((prev) => [
        ...prev,
        {
          id: result.historyItem.id,
          role: "generation",
          content: result.title,
          previewUrls: result.historyItem.previewUrls,
        },
        {
          id: `finish-${result.historyItem.id}`,
          role: "system",
          kind: "finish",
          content: t("ready", {
            title: result.title,
            count: result.frameCount,
          }),
        },
      ]);
      setAnswers([]);

      const loaded = await listChatSessions({ canvasId });
      if (!isStale(token) && loaded.success) setSessions(loaded.sessions);

      const doc = await reloadBoard();
      if (isStale(token)) return;

      if (manager && canvasId && doc) {
        try {
          const { placePendingAssetsOnCanvas } =
            await import("@/lib/studio/place-pending-assets");
          await placePendingAssetsOnCanvas(manager, canvasId, doc);
        } catch {
          /* stash miss / IDB — non-fatal */
        }
      }

      endTrace("done");
      playSound("success", 0.55);

      // Studio chat page → editor after first generate.
      if (useInfinityStore.getState().studioChatBootstrap) {
        useInfinityStore.getState().clearStudioChatBootstrap();
        useInfinityStore.getState().setCanvasRevealed(true);
        onStudioGenerateComplete?.();
      }
    } catch (error) {
      if (isStale(token)) return;
      endTrace("error");
      toast.error(error instanceof Error ? error.message : t("failed"));
      await reloadBoard();
    } finally {
      if (!isStale(token)) {
        setBusy(false);
        useInfinityStore.getState().setGenerating(false);
      }
    }
  };

  const runAnalyze = async (
    text: string,
    nextAnswers = answers,
    opts?: {
      userContent?: string;
      clarifyingAnswer?: boolean;
    },
  ) => {
    if (!canvasId || text.trim().length < 2 || busy || isGenerating) return;
    const sessionId = await ensureSession();
    if (!sessionId) return;

    const token = ++workTokenRef.current;
    setAwaitingConsent(false);
    setBusy(true);
    useInfinityStore.getState().setGenerating(true);
    beginTrace([
      { label: t("traceClarify"), status: "running" },
      { label: t("traceGenerate"), status: "pending" },
    ]);
    try {
      const result = await analyzeChatTopic({
        canvasId,
        sessionId,
        topic: text.trim(),
        language,
        answers: rulesFromAnswers(nextAnswers),
        userContent: opts?.userContent,
        clarifyingAnswer: opts?.clarifyingAnswer ?? false,
      });
      if (isStale(token)) return;
      if (result.success === false) {
        endTrace("error");
        toast.error(result.error);
        return;
      }

      setChatMessages((prev) => {
        const incoming = result.messages.map((row) => {
          const local = dtoToLocal(row);
          if (!local.suggestions?.length) return local;
          return {
            ...local,
            suggestions: freshSuggestions(local.suggestions, nextAnswers),
          };
        });
        const withoutLocal = prev.filter(
          (m) =>
            !m.id.startsWith("local-user-") &&
            !m.id.startsWith("local-answer-"),
        );

        if (opts?.clarifyingAnswer) {
          const answer = incoming.find((m) => m.kind === "clarifying_answer");
          const assistants = incoming.filter((m) => m.role === "assistant");
          return [
            ...withoutLocal,
            ...(answer ? [answer] : []),
            ...assistants,
          ];
        }

        const serverUser = incoming.find(
          (m) => m.role === "user" && m.kind !== "clarifying_answer",
        );
        const rest = incoming.filter((m) => m.id !== serverUser?.id);
        const deduped = serverUser
          ? withoutLocal.filter(
              (m) =>
                !(
                  m.role === "user" &&
                  m.kind !== "clarifying_answer" &&
                  m.content === serverUser.content
                ),
            )
          : withoutLocal;
        return [
          ...deduped,
          ...(serverUser ? [serverUser] : []),
          ...rest,
        ];
      });

      const chips = freshSuggestions(result.suggestions, nextAnswers);
      const done =
        result.readyToGenerate ||
        nextAnswers.length >= MAX_CLARIFY ||
        chips.length === 0;
      if (done) {
        askConsent();
        return;
      }
      endTrace("done");
    } catch (error) {
      if (isStale(token)) return;
      endTrace("error");
      toast.error(error instanceof Error ? error.message : t("failed"));
    } finally {
      if (!isStale(token)) {
        setBusy(false);
        useInfinityStore.getState().setGenerating(false);
      }
    }
  };

  // Studio home → editor chat-first: seed the user bubble and run analyze once.
  useEffect(() => {
    if (!studioChatBootstrap || !sessionsReady || !canvasId || !activeSessionId) {
      return;
    }
    if (bootstrapStartedRef.current === canvasId) return;

    if (chatMessages.length > 0) {
      bootstrapStartedRef.current = canvasId;
      useInfinityStore.getState().clearStudioChatBootstrap();
      return;
    }
    if (busy || isGenerating) return;

    const text = studioChatBootstrap.topic.trim();
    if (text.length < 2) {
      bootstrapStartedRef.current = canvasId;
      useInfinityStore.getState().clearStudioChatBootstrap();
      useInfinityStore.getState().setCanvasRevealed(true);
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
        role: "user",
        content: text,
      },
    ]);
    useInfinityStore.getState().clearStudioChatBootstrap();
    // Not-thinking: skip clarifying questions.
    if (!thinkingOn) {
      setAwaitingConsent(true);
      return;
    }
    void runAnalyze(text);
    // Intentionally once per canvas bootstrap — runAnalyze is stable enough here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    studioChatBootstrap,
    sessionsReady,
    canvasId,
    activeSessionId,
    chatMessages.length,
    busy,
    isGenerating,
  ]);

  const submit = async () => {
    const text = topic.trim();
    if (text.length < 2 || busy || isGenerating) return;
    setTopic("");
    setAnswers([]);
    setAwaitingConsent(false);
    setChatMessages((prev) => [
      ...prev.filter((m) => !m.id.startsWith("local-user-")),
      {
        id: `local-user-${Date.now()}`,
        role: "user",
        content: text,
      },
    ]);
    if (thinking) {
      await runAnalyze(text, []);
      return;
    }
    setAwaitingConsent(true);
  };

  const answerClarifying = (answer: QuestionAnswer) => {
    const label = [
      ...answer.labels.map((l) => l.trim()).filter(Boolean),
      ...(answer.other?.trim() ? [answer.other.trim()] : []),
    ][0];
    if (!label) return;

    const next = answers.includes(label) ? answers : [...answers, label];
    setAnswers(next);
    setAwaitingConsent(false);

    const seed = topicSeed(topic, chatMessages, label);
    // Cap clarifying rounds — then consent, no more analyze loops.
    if (next.length >= MAX_CLARIFY || !thinking) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `local-answer-${Date.now()}`,
          role: "user",
          kind: "clarifying_answer",
          content: label,
        },
      ]);
      askConsent();
      return;
    }

    void runAnalyze(seed, next, {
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
      return andAfter
        ? prev.slice(0, index)
        : prev.filter((m) => m.id !== messageId);
    });
    return true;
  };

  const editMessage = async (item: LocalMessage) => {
    if (item.role !== "user") return;
    const ok = await removeMessage(item.id, true);
    if (!ok) return;
    setTopic(item.content);
    setAnswers([]);
  };

  const pickStyle = (next: string | null) => {
    setStyleName(next);
    setStylesOpen(false);
    setStylesQuery("");
  };

  const working = busy || isGenerating;
  const outputting =
    traceStatus === "running" &&
    traceSteps.some(
      (step) =>
        step.status === "running" && step.label === t("traceGenerate"),
    );

  return (
    <TooltipProvider>
      <aside
        className={cn(
          "flex h-full shrink-0 flex-col bg-background",
          variant === "sidebar" &&
            "w-[min(100%,24rem)] border-l border-border/40",
          variant === "fullscreen" && "w-full max-w-2xl border-0",
          className,
        )}
      >
        <header className="flex h-14 shrink-0 items-center gap-0.5 px-3.5">
          <h2 className="min-w-0 flex-1 truncate text-[14px] font-semibold tracking-tight text-foreground">
            {chatTitle}
          </h2>

          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="rounded-md"
            aria-label={t("newChat")}
            onClick={() => {
              if (!canvasId) return;
              void (async () => {
                const created = await createChatSession({ canvasId });
                if (created.success === false) {
                  toast.error(created.error);
                  return;
                }
                setSessions((prev) => [created.session, ...prev]);
                setActiveSessionId(created.session.id);
                setChatMessages([]);
                setAnswers([]);
                setAwaitingConsent(false);
                setTopic("");
                setTraceSteps([]);
                setTraceStatus("done");
                useInfinityStore.getState().createChat();
              })();
            }}
          >
            <MessageSquarePlus className="size-4 stroke-[1.5]" />
          </Button>

          <Popover
            open={historyOpen}
            onOpenChange={(open) => {
              setHistoryOpen(open);
              if (!open) {
                setHistoryQuery("");
                setRenamingSessionId(null);
              }
            }}
          >
            <PopoverTrigger asChild>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="rounded-md"
                aria-label={t("history")}
                aria-expanded={historyOpen}
              >
                <ChevronDown
                  className={cn(
                    "size-4 stroke-[1.5] transition-transform",
                    historyOpen && "rotate-180",
                  )}
                />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              side="bottom"
              sideOffset={8}
              className="w-[min(100vw-2rem,20rem)] rounded-md border-0 p-0 shadow-sm dark:border dark:border-border/50"
            >
              <div className="px-3.5 pt-3.5 pb-2">
                <p className="text-[14px] font-semibold tracking-tight text-foreground">
                  {t("history")}
                </p>
              </div>
              <div className="px-3 pb-2">
                <label className="flex h-10 items-center gap-2 rounded-md bg-muted/40 px-3">
                  <Search className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
                  <input
                    type="search"
                    value={historyQuery}
                    onChange={(e) => setHistoryQuery(e.target.value)}
                    placeholder={t("searchChats")}
                    className="min-w-0 flex-1 bg-transparent text-[13px] font-normal text-foreground outline-none placeholder:text-muted-foreground"
                    aria-label={t("searchChats")}
                  />
                </label>
              </div>
              <div className="max-h-[min(18rem,50vh)] overflow-y-auto overscroll-contain p-1.5 pt-0">
                {filteredSessions.length === 0 ? (
                  <p className="px-3 py-6 text-center text-[12px] text-muted-foreground">
                    {t("noChats")}
                  </p>
                ) : (
                  filteredSessions.map((session) => {
                    const active = session.id === activeSession?.id;
                    const label = session.title.trim() || t("title");
                    const renaming = renamingSessionId === session.id;

                    if (renaming) {
                      return (
                        <div
                          key={session.id}
                          className="flex items-center rounded-md px-2.5 py-1.5"
                        >
                          <input
                            autoFocus
                            value={renameDraft}
                            aria-label={t("chatTitle")}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={() => {
                              void (async () => {
                                const next = renameDraft.trim() || label;
                                setRenamingSessionId(null);
                                if (next === label) return;
                                const result = await renameChatSession({
                                  sessionId: session.id,
                                  title: next,
                                });
                                if (result.success === false) {
                                  toast.error(result.error);
                                  return;
                                }
                                setSessions((prev) =>
                                  prev.map((row) =>
                                    row.id === session.id ? result.session : row,
                                  ),
                                );
                              })();
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                (e.target as HTMLInputElement).blur();
                              }
                              if (e.key === "Escape") {
                                setRenamingSessionId(null);
                              }
                            }}
                            className="h-8 w-full rounded-md bg-muted/40 px-2 text-[13px] font-normal text-foreground outline-none"
                          />
                        </div>
                      );
                    }

                    return (
                      <div
                        key={session.id}
                        className={cn(
                          "group flex w-full items-center gap-0.5 rounded-md transition-colors",
                          active
                            ? "bg-muted/60 text-foreground"
                            : "text-foreground hover:bg-muted/40",
                        )}
                      >
                        <button
                          type="button"
                          className="min-w-0 flex-1 truncate px-2.5 py-2.5 text-left text-[13px] font-normal"
                          onClick={() => {
                            void loadSession(session.id);
                            setHistoryOpen(false);
                            setHistoryQuery("");
                          }}
                        >
                          {label}
                        </button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              aria-label={t("chatActions")}
                              className="mr-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 outline-none transition-opacity hover:bg-muted/50 hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreHorizontal className="size-4 stroke-[1.5]" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            sideOffset={6}
                            className="min-w-40 rounded-md border-0 bg-popover p-1.5 shadow-sm dark:border-0"
                            onCloseAutoFocus={(e) => e.preventDefault()}
                          >
                            <DropdownMenuItem
                              className="cursor-pointer gap-2 rounded-md px-2.5 py-2 text-[13px] font-normal focus:bg-muted/50"
                              onSelect={() => {
                                setRenameDraft(label);
                                setRenamingSessionId(session.id);
                              }}
                            >
                              <Pencil className="size-5 stroke-[1.5]" />
                              {t("renameChat")}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="cursor-pointer gap-2 rounded-md px-2.5 py-2 text-[13px] font-normal text-destructive focus:bg-muted/50 focus:text-destructive"
                              onSelect={() => {
                                void (async () => {
                                  const result = await deleteChatSession({
                                    sessionId: session.id,
                                  });
                                  if (result.success === false) {
                                    toast.error(result.error);
                                    return;
                                  }
                                  setSessions((prev) => {
                                    const next = prev.filter(
                                      (row) => row.id !== session.id,
                                    );
                                    if (activeSessionId === session.id) {
                                      const fallback = next[0];
                                      setActiveSessionId(fallback?.id ?? null);
                                      if (fallback) void loadSession(fallback.id);
                                      else {
                                        setChatMessages([]);
                                        setAnswers([]);
                                        setAwaitingConsent(false);
                                        setTopic("");
                                        setTraceSteps([]);
                                        setTraceStatus("done");
                                      }
                                    }
                                    return next;
                                  });
                                })();
                              }}
                            >
                              <Trash className="size-5 stroke-[1.5]" />
                              {t("deleteChat")}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    );
                  })
                )}
              </div>
            </PopoverContent>
          </Popover>

          {onClose ? (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="rounded-md"
              aria-label={t("close")}
              onClick={onClose}
            >
              <X className="size-4 stroke-[1.5]" />
            </Button>
          ) : null}
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-3">
          {chatMessages.length === 0 && !working && traceSteps.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center gap-1.5 px-1 py-6">
              {stylesLoading ? (
                <p className="text-[12px] text-muted-foreground">
                  {t("stylesLoading")}
                </p>
              ) : styles.length === 0 ? (
                <p className="text-[12px] text-muted-foreground">
                  {t("stylesEmpty")}
                </p>
              ) : (
                <div className="flex w-full max-w-[26rem] flex-col items-center gap-2.5">
                  <p className="text-center text-[13px] font-normal text-muted-foreground">
                    {t("tryStyles")}
                  </p>
                  {chunkStyleCloud(
                    styles.slice(0, 7).map((style, index) => ({ style, index })),
                  ).map((row, rowIndex) => (
                    <div
                      key={`style-row-${rowIndex}`}
                      className="flex flex-wrap items-center justify-center gap-2"
                    >
                      {row.map(({ style, index }) => {
                        const active = styleName === style.name;
                        const { Icon, tone } = styleChipVisual(index);
                        return (
                          <button
                            key={style.name}
                            type="button"
                            onClick={() =>
                              setStyleName(active ? null : style.name)
                            }
                            className={cn(
                              "inline-flex max-w-full items-center gap-2 rounded-full border border-border/60 bg-background px-3.5 py-2 text-[13px] font-normal leading-none text-foreground shadow-none transition-colors",
                              "hover:bg-muted/40 dark:border-border/50 dark:bg-background dark:hover:bg-muted/30",
                              active &&
                                "border-foreground/20 bg-muted/50 dark:bg-muted/40",
                            )}
                          >
                            <Icon
                              className={cn(
                                "size-4 shrink-0 stroke-[1.5]",
                                tone,
                              )}
                            />
                            <span className="truncate">
                              {localizeStyle(style.name)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setStylesOpen(true)}
                    className="mt-0.5 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background px-3.5 py-2 text-[13px] font-normal leading-none text-foreground shadow-none transition-colors hover:bg-muted/40 dark:border-border/50 dark:bg-background dark:hover:bg-muted/30"
                  >
                    <BookOpen className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
                    {t("allStyles")}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <ul className="flex flex-col gap-3 pt-1">
              {chatMessages.map((item, index) => {
                if (item.kind === "clarifying_answer") return null;

                if (item.kind === "finish" || item.role === "system") {
                  return (
                    <li key={item.id}>
                      <p className="rounded-md bg-emerald-500/10 px-3 py-2 text-[13px] leading-relaxed text-emerald-700 dark:text-emerald-300">
                        {item.content}
                      </p>
                    </li>
                  );
                }

                if (item.role === "user") {
                  return (
                    <li key={item.id} className="group ml-8 space-y-1">
                      <div className="rounded-2xl bg-muted/50 px-3.5 py-2.5 dark:bg-muted/35">
                        <p className="text-[13px] leading-relaxed text-foreground">
                          {item.content}
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7 rounded-md text-muted-foreground"
                          aria-label={t("editMessage")}
                          disabled={working}
                          onClick={() => void editMessage(item)}
                        >
                          <Pencil className="size-3.5 stroke-[1.5]" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7 rounded-md text-muted-foreground hover:text-destructive"
                          aria-label={t("deleteMessage")}
                          disabled={working}
                          onClick={() => void removeMessage(item.id, true)}
                        >
                          <Trash className="size-3.5 stroke-[1.5]" />
                        </Button>
                      </div>
                    </li>
                  );
                }

                if (item.role === "generation") {
                  const urls = item.previewUrls ?? [];
                  return (
                    <li key={item.id} className="space-y-2">
                      <p className="text-[13px] leading-relaxed text-foreground">
                        {item.content}
                      </p>
                      {urls.length > 0 ? (
                        <div className="grid grid-cols-2 gap-2">
                          {urls.slice(0, 4).map((url, imageIndex) => (
                            <button
                              key={`${url}-${imageIndex}`}
                              type="button"
                              className="overflow-hidden rounded-md bg-muted/30 outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring/20"
                              onClick={() => {
                                setGalleryUrls(urls);
                                setGalleryIndex(imageIndex);
                                setGalleryTitle(item.content);
                                setGalleryOpen(true);
                              }}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={url}
                                alt=""
                                className="aspect-[4/5] w-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </li>
                  );
                }

                const options = freshSuggestions(
                  item.suggestions,
                  answers,
                ).map((label, optionIndex) => ({
                  id: `${item.id}-${optionIndex}`,
                  label,
                }));
                const folded = answerFromFollowUp(chatMessages, index);
                const isLiveQuestion =
                  options.length > 0 &&
                  !folded &&
                  !working &&
                  !awaitingConsent &&
                  index ===
                    chatMessages.reduce(
                      (last, msg, msgIndex) =>
                        msg.role === "assistant" &&
                        (msg.suggestions?.length ?? 0) > 0
                          ? msgIndex
                          : last,
                      -1,
                    );

                return (
                  <li key={item.id} className="group space-y-1 pr-1">
                    {options.length > 0 ? (
                      <ClarifyingQuestion
                        question={item.content}
                        options={options}
                        answer={folded}
                        allowOther
                        otherLabel={t("somethingElse")}
                        skippedText={t("agentWillDecide")}
                        onAnswer={
                          isLiveQuestion ? answerClarifying : () => undefined
                        }
                        onSkip={
                          isLiveQuestion ? () => askConsent() : undefined
                        }
                        className="border-border/50"
                      />
                    ) : (
                      <p className="text-[13px] leading-relaxed text-foreground">
                        {item.content}
                      </p>
                    )}
                    <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-7 rounded-md text-muted-foreground hover:text-destructive"
                        aria-label={t("deleteMessage")}
                        disabled={working}
                        onClick={() => void removeMessage(item.id, true)}
                      >
                        <Trash className="size-3.5 stroke-[1.5]" />
                      </Button>
                    </div>
                  </li>
                );
              })}

              {traceStatus === "running" ||
              traceStatus === "cancelled" ||
              (traceStatus === "done" && traceSteps.length > 0) ? (
                <li>
                  <ThinkingTrace
                    steps={traceSteps}
                    status={traceStatus}
                    startedAt={traceStartedAt}
                    label={outputting ? t("outputting") : t("thinking")}
                    doneLabel={
                      traceStatus === "cancelled"
                        ? t("cancelled")
                        : t("thoughtThrough")
                    }
                    variant="steps"
                  />
                </li>
              ) : null}

              {awaitingConsent && !working ? (
                <li>
                  <div className="rounded-md bg-muted/40 p-3.5 dark:bg-muted/30">
                    <p className="text-[14px] font-normal text-foreground">
                      {t("consentTitle")}
                    </p>
                    <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
                      {t("consentBody")}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="min-w-0 flex-1 gap-1.5"
                        disabled={!activeSession}
                        onClick={confirmGenerate}
                      >
                        <Sparkles className="size-4 stroke-[1.5]" />
                        {t("consentYes")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        className="min-w-0 flex-1"
                        onClick={() => setAwaitingConsent(false)}
                      >
                        {t("consentNo")}
                      </Button>
                    </div>
                  </div>
                </li>
              ) : null}
            </ul>
          )}
        </div>

        <div className="shrink-0 px-3 pb-3 pt-1">
          <div className="rounded-md bg-muted/40 p-2.5 dark:bg-muted/30">
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={t("placeholder")}
              rows={3}
              className="w-full resize-none rounded-md border-none bg-transparent px-1.5 py-1.5 text-[13px] leading-relaxed text-foreground shadow-none outline-none placeholder:text-muted-foreground"
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  if (working) return;
                  void submit();
                }
              }}
            />
            <div className="mt-1 flex items-center gap-0.5">
              <Popover
                open={stylesOpen}
                onOpenChange={(open) => {
                  setStylesOpen(open);
                  if (!open) setStylesQuery("");
                }}
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className={cn(
                          "rounded-md",
                          (stylesOpen || styleName) && "bg-muted/60",
                        )}
                        aria-label={t("styles")}
                        aria-expanded={stylesOpen}
                      >
                        <BookOpen className="size-4 stroke-[1.5]" />
                      </Button>
                    </PopoverTrigger>
                  </TooltipTrigger>
                  <TooltipContent side="top" sideOffset={8}>
                    {selectedStyle
                      ? localizeStyle(selectedStyle.name)
                      : t("styles")}
                  </TooltipContent>
                </Tooltip>
                <PopoverContent
                  align="start"
                  side="top"
                  sideOffset={10}
                  className="w-[min(100vw-2rem,20rem)] rounded-md border-0 p-0 shadow-sm dark:border dark:border-border/50"
                >
                  <div className="px-3.5 pt-3.5 pb-2">
                    <p className="text-[14px] font-semibold tracking-tight text-foreground">
                      {t("styles")}
                    </p>
                  </div>
                  <div className="px-3 pb-2">
                    <label className="flex h-9 items-center gap-2 rounded-md bg-muted/40 px-3">
                      <Search className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
                      <input
                        type="search"
                        value={stylesQuery}
                        onChange={(e) => setStylesQuery(e.target.value)}
                        placeholder={t("stylesSearch")}
                        className="min-w-0 flex-1 bg-transparent text-[13px] font-normal text-foreground outline-none placeholder:text-muted-foreground"
                        aria-label={t("stylesSearch")}
                      />
                    </label>
                  </div>
                  <div className="max-h-[min(18rem,50vh)] overflow-y-auto overscroll-contain p-1.5 pt-0">
                    <button
                      type="button"
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-md px-2.5 py-2.5 text-left transition-colors",
                        styleName == null
                          ? "bg-muted/60"
                          : "hover:bg-muted/40",
                      )}
                      onClick={() => pickStyle(null)}
                    >
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-muted/70">
                        <Sparkles className="size-3.5 stroke-[1.5] text-muted-foreground" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-normal text-foreground">
                          {t("styleAuto")}
                        </span>
                        <span className="mt-0.5 block text-[12px] leading-snug text-muted-foreground">
                          {t("styleAutoHint")}
                        </span>
                      </span>
                      {styleName == null ? (
                        <Check className="mt-1 size-4 shrink-0 stroke-[1.5]" />
                      ) : null}
                    </button>

                    {stylesLoading ? (
                      <p className="px-3 py-6 text-center text-[12px] text-muted-foreground">
                        {t("stylesLoading")}
                      </p>
                    ) : filteredStyles.length === 0 ? (
                      <p className="px-3 py-6 text-center text-[12px] text-muted-foreground">
                        {t("stylesEmpty")}
                      </p>
                    ) : (
                      filteredStyles.map((style) => {
                        const active = styleName === style.name;
                        return (
                          <button
                            key={style.name}
                            type="button"
                            className={cn(
                              "flex w-full items-start gap-2.5 rounded-full px-2.5 py-2.5 text-left transition-colors",
                              active ? "bg-muted/60" : "hover:bg-muted/40",
                            )}
                            onClick={() => pickStyle(style.name)}
                          >
                            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-muted/70">
                              <BookOpen className="size-3.5 stroke-[1.5] text-muted-foreground" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] font-normal text-foreground">
                                {localizeStyle(style.name)}
                              </span>
                              {localizeStyleHint(style.name, style.description) ? (
                                <span className="mt-0.5 line-clamp-2 block text-[12px] leading-snug text-muted-foreground">
                                  {localizeStyleHint(
                                    style.name,
                                    style.description,
                                  )}
                                </span>
                              ) : null}
                            </span>
                            {active ? (
                              <Check className="mt-1 size-4 shrink-0 stroke-[1.5]" />
                            ) : null}
                          </button>
                        );
                      })
                    )}
                  </div>
                </PopoverContent>
              </Popover>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className={cn(
                      "rounded-md",
                      thinking
                        ? "text-sky-600 hover:text-sky-600 dark:text-sky-400 dark:hover:text-sky-400"
                        : "text-muted-foreground",
                    )}
                    aria-label={thinking ? t("thinkingOn") : t("thinkingOff")}
                    aria-pressed={thinking}
                    onClick={() => setThinking((prev) => !prev)}
                  >
                    <Lightbulb className="size-4 stroke-[1.5]" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  sideOffset={8}
                  className="max-w-[14rem] flex-col items-start gap-0.5 px-3 py-2"
                >
                  <span className="text-[13px] font-semibold">{t("thinking")}</span>
                  <span className="text-[12px] font-normal opacity-80">
                    {t("thinkingHint")}
                  </span>
                </TooltipContent>
              </Tooltip>

              <div className="flex-1" />

              {working ? (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className={cn(
                    controlSize,
                    "shrink-0 rounded-full bg-foreground text-background hover:bg-foreground/90 hover:text-background disabled:opacity-40",
                  )}
                  aria-label={t("cancelGenerate")}
                  onClick={cancelWork}
                >
                  <span className="block size-[14px] rounded-[3.5px] bg-current" />
                </Button>
              ) : (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className={cn(
                    controlSize,
                    "shrink-0 rounded-full bg-foreground text-background hover:bg-foreground/90 hover:text-background disabled:opacity-40",
                  )}
                  disabled={topic.trim().length < 2}
                  aria-label={t("generate")}
                  onClick={() => void submit()}
                >
                  <ArrowUp className="size-5 stroke-[1.5]"  />
                </Button>
              )}
            </div>
          </div>
        </div>
      </aside>
      <ImageGalleryPreview
        open={galleryOpen}
        onOpenChange={setGalleryOpen}
        urls={galleryUrls}
        initialIndex={galleryIndex}
        title={galleryTitle}
      />
    </TooltipProvider>
  );
}
