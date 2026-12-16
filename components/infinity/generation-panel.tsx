"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  createChatSession,
  listChatMessages,
  listChatSessions,
  type ChatMessageDto,
  type ChatSessionDto,
} from "@/actions/chat";
import {
  analyzeChatTopic,
  generateChatCarousel,
} from "@/actions/chat-generate";
import { listAiStyles, type AiStyleInfo } from "@/actions/generate-canvas";
import { Button } from "@/components/ui/button";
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
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { MessageSquarePlusIcon as MessageSquarePlus } from "@/components/icons/message-square-plus";
import { PaletteIcon as Palette } from "@/components/icons/palette";
import { PlayIcon as Play } from "@/components/icons/play";
import { SearchIcon as Search } from "@/components/icons/search";
import { ShapesIcon as Shapes } from "@/components/icons/shapes";
import { ShoppingBagIcon as ShoppingBag } from "@/components/icons/shopping-bag";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { TypeIcon as Type } from "@/components/icons/type";
import { WandIcon as Wand } from "@/components/icons/wand";
import { XIcon as X } from "@/components/icons/x";
import type { IconProps } from "@/components/icons/icon-base";
import { useInfinityManager } from "@/context/infinity-canvas";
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

type LocalMessage = {
  id: string;
  role: "user" | "assistant" | "generation";
  content: string;
  suggestions?: string[];
  questions?: string[];
  previewUrls?: string[];
  readyToGenerate?: boolean;
};

const KNOWN_STYLE_KEYS = [
  "aesthetic",
  "base",
  "cheatsheet",
  "collection",
  "faq",
  "mistakes",
  "vibe",
] as const;

type KnownStyleKey = (typeof KNOWN_STYLE_KEYS)[number];

function styleKey(name: string): string {
  return name.replace(/^s_/, "").replace(/_/g, " ").trim().toLowerCase().split(/\s+/)[0] ?? "";
}

function asKnownStyleKey(name: string): KnownStyleKey | null {
  const key = styleKey(name);
  return (KNOWN_STYLE_KEYS as readonly string[]).includes(key)
    ? (key as KnownStyleKey)
    : null;
}

function fallbackStyleLabel(name: string) {
  return name.replace(/^s_/, "").replace(/_/g, " ");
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
  return {
    id: row.id,
    role:
      row.role === "assistant" || row.role === "generation"
        ? row.role
        : "user",
    content: row.content,
    suggestions: Array.isArray(meta.suggestions)
      ? meta.suggestions.filter((s): s is string => typeof s === "string")
      : undefined,
    questions: Array.isArray(meta.questions)
      ? meta.questions.filter((q): q is string => typeof q === "string")
      : undefined,
    previewUrls: Array.isArray(historyItem?.previewUrls)
      ? historyItem.previewUrls.filter(
          (u): u is string => typeof u === "string",
        )
      : Array.isArray(meta.previewUrls)
        ? meta.previewUrls.filter((u): u is string => typeof u === "string")
        : undefined,
    readyToGenerate: Boolean(meta.readyToGenerate),
  };
}

export function InfinityGenerationPanel({
  className,
  onClose,
}: {
  className?: string;
  onClose?: () => void;
}) {
  const t = useTranslations("infinity.generate");
  const locale = useLocale();
  const language = locale === "en" || locale === "be" ? locale : "ru";
  const canvasId = useInfinityStore((s) => s.canvasId);
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const manager = useInfinityManager();

  const [sessions, setSessions] = useState<ChatSessionDto[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<LocalMessage[]>([]);
  const [topic, setTopic] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyQuery, setHistoryQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState(true);
  const [styles, setStyles] = useState<AiStyleInfo[]>([]);
  const [stylesLoading, setStylesLoading] = useState(false);
  const [stylesOpen, setStylesOpen] = useState(false);
  const [stylesQuery, setStylesQuery] = useState("");
  const [styleName, setStyleName] = useState<string | null>(null);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? sessions[0],
    [activeSessionId, sessions],
  );
  const chatTitle = activeSession?.title?.trim() || t("title");

  const filteredSessions = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    const list = [...sessions].sort(
      (a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt),
    );
    if (!q) return list;
    return list.filter((s) => s.title.toLowerCase().includes(q));
  }, [sessions, historyQuery]);

  const localizeStyle = (name: string) => {
    const key = asKnownStyleKey(name);
    return key ? t(`styleLabels.${key}`) : fallbackStyleLabel(name);
  };

  const localizeStyleHint = (name: string, fallback: string | null) => {
    const key = asKnownStyleKey(name);
    return key ? t(`styleHints.${key}`) : fallback;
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
    if (!canvasId) return;
    let cancelled = false;
    void (async () => {
      const listed = await listChatSessions({ canvasId });
      if (cancelled || !listed.success) return;
      if (listed.sessions.length === 0) {
        const created = await createChatSession({ canvasId });
        if (!created.success || cancelled) return;
        setSessions([created.session]);
        setActiveSessionId(created.session.id);
        setChatMessages([]);
        return;
      }
      setSessions(listed.sessions);
      const first = listed.sessions[0]!;
      setActiveSessionId(first.id);
      const msgs = await listChatMessages({ sessionId: first.id });
      if (!cancelled && msgs.success) {
        setChatMessages(msgs.messages.map(dtoToLocal));
        const lastAssistant = [...msgs.messages]
          .reverse()
          .find((m) => m.role === "assistant");
        if (lastAssistant) {
          const local = dtoToLocal(lastAssistant);
          setSuggestions(local.suggestions ?? []);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [canvasId]);

  const loadSession = async (sessionId: string) => {
    setActiveSessionId(sessionId);
    useInfinityStore.getState().selectChat(sessionId);
    const msgs = await listChatMessages({ sessionId });
    if (msgs.success === false) {
      toast.error(msgs.error);
      return;
    }
    const local = msgs.messages.map(dtoToLocal);
    setChatMessages(local);
    const lastAssistant = [...local].reverse().find((m) => m.role === "assistant");
    setSuggestions(lastAssistant?.suggestions ?? []);
    setAnswers([]);
  };

  const runGenerate = async (
    text: string,
    rules: string[],
    sessionId: string,
  ) => {
    if (!canvasId) return;
    setBusy(true);
    useInfinityStore.getState().setGenerating(true);
    try {
      const result = await generateChatCarousel({
        canvasId,
        sessionId,
        topic: text,
        language,
        questions: rules,
        slidesCount: 6,
        styleName,
      });
      if (result.success === false) {
        toast.error(result.error);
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
      ]);
      setSuggestions([]);
      setAnswers([]);

      const loaded = await listChatSessions({ canvasId });
      if (loaded.success) setSessions(loaded.sessions);

      if (manager) {
        const { getCanvas } = await import("@/actions/canvas");
        const canvas = await getCanvas(canvasId);
        if (canvas.success) {
          const { isInfinityDocument, emptyInfinityDocument } =
            await import("@/lib/infinity/types");
          const doc = isInfinityDocument(canvas.canvasJSON)
            ? canvas.canvasJSON
            : emptyInfinityDocument();
          useInfinityStore.getState().setDocument(doc, false);
          useInfinityStore.getState().markClean();
          await manager.loadDocument(doc);
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("failed"));
    } finally {
      setBusy(false);
      useInfinityStore.getState().setGenerating(false);
    }
  };

  const runAnalyze = async (text: string, nextAnswers = answers) => {
    if (!canvasId || text.trim().length < 2 || busy || isGenerating) return;
    const sessionId = await ensureSession();
    if (!sessionId) return;

    setBusy(true);
    useInfinityStore.getState().setGenerating(true);
    try {
      const result = await analyzeChatTopic({
        canvasId,
        sessionId,
        topic: text.trim(),
        language,
        answers: nextAnswers,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }

      setChatMessages((prev) => [
        ...prev,
        {
          id: `local-user-${Date.now()}`,
          role: "user",
          content: text.trim(),
        },
        {
          id: `local-assistant-${Date.now()}`,
          role: "assistant",
          content: result.message,
          suggestions: result.suggestions,
          questions: result.questions,
          readyToGenerate: result.readyToGenerate,
        },
      ]);
      setSuggestions(result.suggestions);
      setTopic("");

      if (result.readyToGenerate) {
        await runGenerate(
          text.trim(),
          [...nextAnswers, ...result.questions],
          sessionId,
        );
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("failed"));
    } finally {
      setBusy(false);
      useInfinityStore.getState().setGenerating(false);
    }
  };

  const submit = async () => {
    const text = topic.trim();
    if (text.length < 2 || busy || isGenerating) return;
    if (thinking) {
      await runAnalyze(text);
      return;
    }
    const sessionId = await ensureSession();
    if (!sessionId) return;
    setChatMessages((prev) => [
      ...prev,
      {
        id: `local-user-${Date.now()}`,
        role: "user",
        content: text,
      },
    ]);
    setTopic("");
    await runGenerate(text, answers, sessionId);
  };

  const pickSuggestion = (chip: string) => {
    const next = answers.includes(chip) ? answers : [...answers, chip];
    setAnswers(next);
    const seed =
      topic.trim() ||
      chatMessages.find((m) => m.role === "user")?.content ||
      chip;
    if (thinking) {
      void runAnalyze(seed, next);
      return;
    }
    void (async () => {
      const sessionId = await ensureSession();
      if (!sessionId) return;
      await runGenerate(seed, next, sessionId);
    })();
  };

  const pickStyle = (next: string | null) => {
    setStyleName(next);
    setStylesOpen(false);
    setStylesQuery("");
  };

  const working = busy || isGenerating;

  return (
    <TooltipProvider>
      <aside
        className={cn(
          "flex h-full w-[min(100%,24rem)] shrink-0 flex-col border-l border-border/40 bg-background",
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
                setSuggestions([]);
                setAnswers([]);
                setTopic("");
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
              if (!open) setHistoryQuery("");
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
                    return (
                      <button
                        key={session.id}
                        type="button"
                        className={cn(
                          "flex w-full items-center rounded-md px-2.5 py-2.5 text-left text-[13px] font-normal transition-colors",
                          active
                            ? "bg-muted/60 text-foreground"
                            : "text-foreground hover:bg-muted/40",
                        )}
                        onClick={() => {
                          void loadSession(session.id);
                          setHistoryOpen(false);
                          setHistoryQuery("");
                        }}
                      >
                        <span className="min-w-0 flex-1 truncate">
                          {session.title.trim() || t("title")}
                        </span>
                      </button>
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
          {chatMessages.length === 0 ? (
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
                <div className="flex w-full max-w-[22rem] flex-col items-center gap-1.5">
                  {chunkStyleCloud(
                    styles.slice(0, 7).map((style, index) => ({ style, index })),
                  ).map((row, rowIndex) => (
                    <div
                      key={`style-row-${rowIndex}`}
                      className="flex flex-wrap items-center justify-center gap-1.5"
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
                              "inline-flex max-w-full items-center gap-1.5 rounded-full border border-border/70 bg-background px-2.5 py-1 text-[12px] font-normal leading-none text-foreground shadow-none transition-colors",
                              "hover:bg-muted/40 dark:border-border/50 dark:bg-background/40 dark:hover:bg-muted/30",
                              active &&
                                "border-foreground/25 bg-muted/50 dark:bg-muted/40",
                            )}
                          >
                            <Icon
                              className={cn(
                                "size-3.5 shrink-0 stroke-[1.5]",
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
                    className="mt-0.5 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-2.5 py-1 text-[12px] font-normal leading-none text-foreground shadow-none transition-colors hover:bg-muted/40 dark:border-border/50 dark:bg-background/40 dark:hover:bg-muted/30"
                  >
                    <BookOpen className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
                    {t("allStyles")}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <ul className="flex flex-col gap-3 pt-1">
              {chatMessages.map((item) => (
                <li key={item.id} className="space-y-2">
                  {item.role === "user" ? (
                    <div className="ml-8 rounded-2xl bg-muted/50 px-3.5 py-2.5 dark:bg-muted/35">
                      <p className="text-[13px] leading-relaxed text-foreground">
                        {item.content}
                      </p>
                    </div>
                  ) : item.role === "generation" ? (
                    <div className="space-y-2">
                      <p className="text-[13px] leading-relaxed text-foreground">
                        {item.content}
                      </p>
                      {item.previewUrls && item.previewUrls.length > 0 ? (
                        <div className="grid grid-cols-2 gap-2">
                          {item.previewUrls.slice(0, 4).map((url) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={url}
                              src={url}
                              alt=""
                              className="aspect-[4/5] w-full rounded-md object-cover"
                            />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="space-y-2 pr-4">
                      <p className="text-[13px] leading-relaxed text-foreground">
                        {item.content}
                      </p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {suggestions.length > 0 ? (
          <div className="shrink-0 px-3.5 pb-2">
            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((chip) => {
                const active = answers.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    disabled={working}
                    onClick={() => pickSuggestion(chip)}
                    className={cn(
                      "inline-flex max-w-full items-center rounded-md px-2.5 py-1.5 text-[12px] font-normal transition-colors",
                      active
                        ? "bg-foreground text-background"
                        : "bg-muted/50 text-foreground hover:bg-muted/70 dark:bg-muted/35",
                      "disabled:opacity-50",
                    )}
                  >
                    <span className="truncate">{chip}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="shrink-0 px-3 pb-3 pt-1">
          <div className="rounded-md bg-muted/40 p-2.5 dark:bg-muted/30">
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={t("placeholder")}
              rows={3}
              disabled={working}
              className="w-full resize-none rounded-md border-none bg-transparent px-1.5 py-1.5 text-[13px] leading-relaxed text-foreground shadow-none outline-none placeholder:text-muted-foreground disabled:opacity-60"
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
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
                              "flex w-full items-start gap-2.5 rounded-md px-2.5 py-2.5 text-left transition-colors",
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

              {answers.length > 0 ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="rounded-md px-2.5 text-[12px]"
                  disabled={working || !activeSession}
                  onClick={() => {
                    const seed =
                      topic.trim() ||
                      chatMessages.find((m) => m.role === "user")?.content ||
                      "";
                    if (!activeSession || seed.length < 2) return;
                    void runGenerate(seed, answers, activeSession.id);
                  }}
                >
                  {t("generate")}
                </Button>
              ) : null}

              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="rounded-md bg-foreground text-background hover:bg-foreground/90 hover:text-background"
                disabled={working || topic.trim().length < 2}
                aria-label={working ? t("generating") : t("generate")}
                onClick={() => void submit()}
              >
                {working ? (
                  <Loader2 className="size-5 animate-spin stroke-[1.5]" />
                ) : (
                  <ArrowUp className="size-4 stroke-[1.5]" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
}
