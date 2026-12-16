"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { generateCarousel } from "@/actions/ai";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { AudioLinesIcon as AudioLines } from "@/components/icons/audio-lines";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { LightbulbIcon as Lightbulb } from "@/components/icons/lightbulb";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { MessageSquarePlusIcon as MessageSquarePlus } from "@/components/icons/message-square-plus";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { SearchIcon as Search } from "@/components/icons/search";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { XIcon as X } from "@/components/icons/x";
import { menuIconClass } from "@/components/studio/ui/sidebar-ui";
import { useInfinityManager } from "@/context/infinity-canvas";
import { placeGenerationOnCanvas } from "@/lib/infinity/place-generation";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

const SKILLS = [
  "carousel",
  "instagram",
  "logo",
  "ugc",
] as const;

export function InfinityGenerationPanel({
  className,
  onClose,
}: {
  className?: string;
  onClose?: () => void;
}) {
  const t = useTranslations("infinity.generate");
  const chatSessions = useInfinityStore((s) => s.chatSessions);
  const activeChatId = useInfinityStore((s) => s.activeChatId);
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const projectId = useInfinityStore((s) => s.projectId);
  const manager = useInfinityManager();
  const [topic, setTopic] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyQuery, setHistoryQuery] = useState("");

  const activeSession = useMemo(
    () => chatSessions.find((s) => s.id === activeChatId) ?? chatSessions[0],
    [activeChatId, chatSessions],
  );
  const history = activeSession?.items ?? [];
  const chatTitle = activeSession?.title?.trim() || t("title");

  const filteredSessions = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    const list = [...chatSessions].sort(
      (a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt),
    );
    if (!q) return list;
    return list.filter((s) => s.title.toLowerCase().includes(q));
  }, [chatSessions, historyQuery]);

  const run = async (override?: string) => {
    const trimmed = (override ?? topic).trim();
    if (trimmed.length < 2 || isGenerating) return;

    useInfinityStore.getState().setGenerating(true);
    try {
      const result = await generateCarousel({
        topic: trimmed,
        projectId: projectId ?? undefined,
        slidesCount: 6,
        language: "ru",
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }

      if (manager) {
        const item = await placeGenerationOnCanvas(manager, result.data);
        useInfinityStore.getState().prependGeneration(item);
      } else {
        useInfinityStore.getState().prependGeneration({
          id: result.data.runId,
          topic: result.data.topic,
          style: result.data.style,
          language: result.data.language,
          brand: result.data.brand,
          createdAt: new Date().toISOString(),
          slideCount: result.data.slidesContent.length,
          previewUrls: result.data.slidesContent
            .map((s) => s.imageUrl)
            .filter((u): u is string => Boolean(u)),
        });
      }

      if (result.data.title) {
        useInfinityStore.getState().setTitle(result.data.title);
      }
      setTopic("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("failed"));
    } finally {
      useInfinityStore.getState().setGenerating(false);
    }
  };

  return (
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
            useInfinityStore.getState().createChat();
            setTopic("");
            setHistoryOpen(false);
          }}
        >
          <MessageSquarePlus className={menuIconClass} />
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
            className="w-[min(100vw-2rem,20rem)] rounded-2xl border-0 p-0 shadow-sm dark:border dark:border-border/50"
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
                        useInfinityStore.getState().selectChat(session.id);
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
            <X className={menuIconClass} />
          </Button>
        ) : null}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-3">
        {history.length === 0 ? (
          <div className="flex min-h-full flex-col items-center justify-center gap-4 py-8">
            <p className="text-center text-[15px] font-semibold text-foreground">
              {t("skillsTitle")}
            </p>
            <div className="flex max-w-sm flex-wrap justify-center gap-2">
              {SKILLS.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => {
                    const prompt = t(`skills.${skill}.prompt`);
                    setTopic(prompt);
                  }}
                  className="inline-flex items-center gap-2 rounded-md border-none bg-muted/40 px-3 py-2 text-[13px] font-normal text-foreground shadow-none transition-colors hover:bg-muted/60 dark:bg-muted/30 dark:hover:bg-muted/45"
                >
                  <Sparkles className="size-3.5 stroke-[1.5] text-muted-foreground" />
                  {t(`skills.${skill}.label`)}
                </button>
              ))}
            </div>
            <p className="max-w-xs text-center text-[12px] leading-snug text-muted-foreground">
              {t("empty")}
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-4 pt-1">
            {history.map((item) => (
              <li key={item.id} className="space-y-2">
                <div className="rounded-md bg-muted/40 px-3.5 py-3 dark:bg-muted/30">
                  <p className="text-[13px] leading-relaxed text-foreground">
                    {item.topic}
                  </p>
                  <p className="mt-1.5 text-[12px] text-muted-foreground">
                    {t("resultMeta", {
                      style: item.style,
                      count: item.slideCount,
                    })}
                  </p>
                </div>
                {item.previewUrls.length > 0 ? (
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
              </li>
            ))}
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
            disabled={isGenerating}
            className="w-full resize-none rounded-md border-none bg-transparent px-1.5 py-1.5 text-[13px] leading-relaxed text-foreground shadow-none outline-none placeholder:text-muted-foreground disabled:opacity-60"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                void run();
              }
            }}
          />
          <div className="mt-1 flex items-center gap-0.5">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="rounded-md"
              aria-label={t("attach")}
              onClick={() => toast.message(t("soon"))}
            >
              <Plus className={menuIconClass} />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="rounded-md"
              aria-label={t("library")}
              onClick={() => toast.message(t("soon"))}
            >
              <BookOpen className={menuIconClass} />
            </Button>
            <button
              type="button"
              className="inline-flex h-10 items-center gap-1 rounded-md px-2.5 text-[13px] font-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
              onClick={() => toast.message(t("soon"))}
            >
              {t("agent")}
              <ChevronDown className="size-3.5 stroke-[1.5]" />
            </button>
            <div className="flex-1" />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="rounded-md"
              aria-label={t("ideas")}
              onClick={() => toast.message(t("soon"))}
            >
              <Lightbulb className={menuIconClass} />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="rounded-md bg-foreground text-background hover:bg-foreground/90 hover:text-background"
              disabled={isGenerating || topic.trim().length < 2}
              aria-label={isGenerating ? t("generating") : t("generate")}
              onClick={() => void run()}
            >
              {isGenerating ? (
                <Loader2 className="size-5 animate-spin stroke-[1.5]" />
              ) : (
                <AudioLines className={menuIconClass} />
              )}
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
