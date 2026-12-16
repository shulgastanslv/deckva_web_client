"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { startGenerateCanvas } from "@/actions/generate-canvas";
import { AuthModal } from "@/components/auth/auth-modal";
import {
  GenerateDialog,
  type GenerateDialogValues,
} from "@/components/studio/generate-dialog";
import {
  StudioPromptStylesPanel,
  categoryIcon,
  type PromptCategoryId,
} from "@/components/studio/studio-prompt-styles-panel";
import { VoiceInput } from "@/components/voice-input";
import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { PaperclipIcon as Paperclip } from "@/components/icons/paperclip";
import { PlugIcon as Plug } from "@/components/icons/plug";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { ScrollTextIcon as ScrollText } from "@/components/icons/scroll-text";
import { ShapesIcon as Shapes } from "@/components/icons/shapes";
import { Button } from "@/components/ui/button";
import { controlSize } from "@/components/ui/control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDictate } from "@/hooks/use-dictate";
import { stashStudioIntent } from "@/lib/studio/pending-intent";
import {
  allStyleThemes,
  categoryIdForTheme,
  localizeStyleText,
  pickRandomStyles,
  type StyleTheme,
} from "@/lib/studio/styles";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";
import { messages } from "@/lib/messages";

const PLACEHOLDER_KEYS = [
  "1",
  "2",
  "3",
  "5",
  "11",
  "15",
  "19",
  "27",
] as const;

export function StudioPromptInput() {
  const router = useRouter();
  const locale = useLocale();
  const { data: session, status } = useSession();
  const t = useTranslations("studio");
  const tPrompt = useTranslations("studio.prompt");
  const tAi = useTranslations("editor.ai");

  const firstName =
    session?.user?.name?.trim().split(/\s+/)[0] ||
    session?.user?.email?.split("@")[0] ||
    null;
  const headline = firstName
    ? t("homeHeadlineNamed", { name: firstName })
    : t("homeHeadline");

  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [plusOpen, setPlusOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [stylesOpen, setStylesOpen] = useState(false);
  const [activeCategory, setActiveCategory] =
    useState<PromptCategoryId>("education");
  const [preferredStyle, setPreferredStyle] = useState<string | null>(null);
  const [styleChips, setStyleChips] = useState<StyleTheme[]>([]);
  const [multiline, setMultiline] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setStyleChips(pickRandomStyles(allStyleThemes(), 6, 7));
  }, []);

  const language = locale === "en" || locale === "be" ? locale : "ru";
  const whisperLang = locale === "en" ? "english" : "russian";
  const topic = value.trim();

  const dictate = useDictate({
    language: whisperLang,
    onText: (text) => {
      setValue((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
    },
  });

  const rotatingPlaceholder = useMemo(() => {
    const key = PLACEHOLDER_KEYS[placeholderIndex] ?? PLACEHOLDER_KEYS[0]!;
    return t(`placeholderCarouselVariants.${key}`);
  }, [placeholderIndex, t]);

  useEffect(() => {
    if (value.trim() || focused || busy) return;
    const timer = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDER_KEYS.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [value, focused, busy]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    const next = Math.min(Math.max(el.scrollHeight, 40), 160);
    el.style.height = `${next}px`;
    setMultiline(next > 48);
  }, [value, rotatingPlaceholder]);

  const soon = () => toast.message(tPrompt("comingSoon"));

  const openCategory = (id: PromptCategoryId) => {
    if (stylesOpen && activeCategory === id) {
      setStylesOpen(false);
      return;
    }
    setActiveCategory(id);
    setStylesOpen(true);
  };

  const pickSuggestion = (theme: StyleTheme) => {
    setValue(localizeStyleText(theme.text, locale));
    setPreferredStyle(theme.style);
    setStylesOpen(false);
  };

  const openDialog = () => {
    if (topic.length < 2 || busy) return;
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    setDialogOpen(true);
  };

  const confirmGenerate = async (values: GenerateDialogValues) => {
    if (topic.length < 2 || busy) return;

    setBusy(true);
    try {
      const result = await startGenerateCanvas({
        topic,
        title: values.title,
        language,
        slidesCount: values.slidesCount,
        styleName: values.styleName,
        isPublic: values.isPublic,
      });
      if (!result.success) {
        toast.error(messages.errors.generateCarousel);
        return;
      }

      stashStudioIntent({
        type: "generate",
        canvasId: result.id,
        topic,
        title: result.title,
        slidesCount: values.slidesCount,
        styleName: values.styleName,
        language,
        brand: null,
      });
      useInfinityStore.getState().setGenerating(true);

      setDialogOpen(false);
      setValue("");
      setPreferredStyle(null);
      setStylesOpen(false);
      router.push(`/studio/editor?canvas=${encodeURIComponent(result.id)}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : tPrompt("generating"),
      );
    } finally {
      setBusy(false);
    }
  };

  const voiceBusy =
    dictate.status === "listening" || dictate.status === "transcribing";

  return (
    <>
      <div className="mx-auto flex w-full max-w-[52rem] flex-col items-center px-2 sm:px-4">
        <h2 className="mb-10 text-center text-[24px] font-normal tracking-tight text-foreground sm:mb-4 sm:text-[24px]">
          {headline}
        </h2>

        <div className="flex w-full flex-col items-center gap-5">
        <div
          className={cn(
            "flex w-full gap-1 bg-muted/40 py-1.5 pr-1.5 pl-2 transition-[border-radius,background-color]",
            "focus-within:bg-muted/50 dark:bg-muted/30 dark:focus-within:bg-muted/40",
            multiline || voiceBusy
              ? "items-end rounded-[28px]"
              : "items-center rounded-full",
          )}
        >
          <DropdownMenu open={plusOpen} onOpenChange={setPlusOpen}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="shrink-0 rounded-full text-muted-foreground hover:text-foreground"
                aria-label={tPrompt("add")}
                disabled={busy || voiceBusy}
              >
                <Plus className="size-5 stroke-[1.5]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              side="top"
              sideOffset={8}
              className="w-56 rounded-2xl p-1.5"
            >
              <DropdownMenuItem
                className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                onSelect={soon}
              >
                <Paperclip className="size-5 stroke-[1.5] text-muted-foreground" />
                {tPrompt("addFiles")}
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 data-[state=open]:bg-muted/50">
                  <ScrollText className="size-5 stroke-[1.5] text-muted-foreground" />
                  {tPrompt("skills")}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="rounded-2xl p-1.5">
                  <DropdownMenuItem
                    className="cursor-pointer rounded-md px-2.5 py-2.5"
                    onSelect={soon}
                  >
                    {tPrompt("comingSoon")}
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 data-[state=open]:bg-muted/50">
                  <Plug className="size-5 stroke-[1.5] text-muted-foreground" />
                  {tPrompt("connectors")}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="rounded-2xl p-1.5">
                  <DropdownMenuItem
                    className="cursor-pointer rounded-md px-2.5 py-2.5"
                    onSelect={soon}
                  >
                    {tPrompt("comingSoon")}
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuItem
                className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                onSelect={soon}
              >
                <Shapes className="size-5 stroke-[1.5] text-muted-foreground" />
                {tPrompt("addAssets")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div
            className={cn(
              "relative min-w-0 flex-1",
              voiceBusy && "hidden",
            )}
          >
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              disabled={busy || voiceBusy}
              rows={1}
              placeholder={rotatingPlaceholder}
              aria-label={tPrompt("topic")}
              className="max-h-40 min-h-10 w-full resize-none overflow-y-auto border-none bg-transparent px-1.5 py-2.5 text-[15px] leading-normal text-foreground shadow-none outline-none placeholder:text-muted-foreground disabled:opacity-60"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  openDialog();
                }
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  openDialog();
                }
                if (
                  e.key === "Tab" &&
                  !e.shiftKey &&
                  !value.trim() &&
                  rotatingPlaceholder
                ) {
                  e.preventDefault();
                  setValue(rotatingPlaceholder);
                }
              }}
            />
            {!value.trim() && !focused && !voiceBusy ? (
              <kbd
                className="pointer-events-none absolute top-1/2 right-1 hidden -translate-y-1/2 items-center rounded-full border border-border/50 bg-background/80 px-1.5 text-[11px] font-normal text-muted-foreground sm:inline-flex h-5"
                title={tPrompt("tabAcceptHint")}
              >
                {tPrompt("tabAccept")}
              </kbd>
            ) : null}
          </div>

          <div
            className={cn(
              "shrink-0",
              voiceBusy && "min-w-0 flex-1",
            )}
          >
            <VoiceInput
              align="end"
              className="w-full"
              status={dictate.status}
              level={dictate.level}
              startedAt={dictate.startedAt}
              onStart={busy ? undefined : dictate.start}
              onStop={dictate.stop}
              onCancel={dictate.cancel}
              errorText={
                dictate.status === "blocked"
                  ? tAi("micBlockedHint")
                  : tAi("micMissedHint")
              }
            />
          </div>

          <Button
            type="button"
            size="icon"
            variant="ghost"
            className={cn(
              controlSize,
              "shrink-0 rounded-full bg-foreground text-background hover:bg-foreground/90 hover:text-background disabled:opacity-40",
            )}
            disabled={busy || voiceBusy || topic.length < 2}
            aria-label={
              busy ? tPrompt("generating") : tPrompt("generateConfirm")
            }
            onClick={openDialog}
          >
            {busy ? (
              <Loader2 className="size-5 animate-spin stroke-[1.5]" />
            ) : (
              <ArrowUp className="size-5 stroke-[1.5]" />
            )}
          </Button>
        </div>

        {stylesOpen ? (
          <StudioPromptStylesPanel
            category={activeCategory}
            onCategoryChange={setActiveCategory}
            onPick={pickSuggestion}
            onClose={() => setStylesOpen(false)}
          />
        ) : null}

        <div className="flex w-full max-w-[44rem] flex-wrap items-center justify-center gap-2.5">
          {styleChips.map((theme) => {
            const categoryId = categoryIdForTheme(theme.id);
            const Icon = categoryIcon(categoryId);
            const active = stylesOpen && activeCategory === categoryId;
            return (
              <button
                key={theme.id}
                type="button"
                disabled={busy || voiceBusy}
                onClick={() => openCategory(categoryId)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border border-border/70 bg-background px-4 py-2 text-[13px] font-normal text-foreground shadow-none transition-colors",
                  "hover:bg-muted/40 dark:border-border/50 dark:bg-muted/20 dark:hover:bg-muted/35",
                  active && "border-border bg-muted/50 dark:bg-muted/45",
                  "disabled:opacity-50",
                )}
              >
                <Icon className="size-4 stroke-[1.5] text-muted-foreground" />
                {theme.style}
              </button>
            );
          })}
        </div>
        </div>
      </div>

      <GenerateDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        topic={topic}
        initialStyleName={preferredStyle}
        busy={busy}
        onConfirm={confirmGenerate}
      />

      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
