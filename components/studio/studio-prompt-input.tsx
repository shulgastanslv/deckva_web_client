"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { createMediaAsset } from "@/actions/assets";
import { startGenerateCanvas } from "@/actions/generate-canvas";
import {
  AttachmentChip,
  type AttachmentStatus,
} from "@/components/attachment-chip";
import { AuthModal } from "@/components/auth/auth-modal";
import {
  GenerateDialog,
  type GenerateDialogValues,
} from "@/components/studio/generate-dialog";
import {
  StudioPromptStylesPanel,
  styleIcon,
  type PromptCategoryId,
} from "@/components/studio/studio-prompt-styles-panel";
import { VoiceInput } from "@/components/voice-input";
import { BrandIcon } from "@/components/studio/brand-icon";
import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import { AudioLinesIcon as AudioLines } from "@/components/icons/audio-lines";
import { BrainIcon as Brain } from "@/components/icons/brain";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { PlugIcon as Plug } from "@/components/icons/plug";
import { PlusIcon as Plus } from "@/components/icons/plus";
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
import {
  fileToDataUrl,
  filterImageFiles,
  MAX_ASSETS,
  stashPendingAssetIds,
} from "@/lib/studio/pending-assets";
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

type AttachedAsset = {
  localId: string;
  name: string;
  size: number;
  type: string;
  file: File;
  previewUrl: string;
  status: AttachmentStatus;
  progress: number;
  error?: string;
  assetId?: string;
};

const ACCEPT_IMAGES = "image/png,image/jpeg,image/jpg,image/webp,image/gif";

export function StudioPromptInput() {
  const router = useRouter();
  const locale = useLocale();
  const { data: session, status } = useSession();
  const t = useTranslations("studio");
  const tPrompt = useTranslations("studio.prompt");
  const tConnectors = useTranslations("studio.connectors");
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
  const [thinking, setThinking] = useState(true);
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
  const [featuredSkillId, setFeaturedSkillId] = useState<string | null>(null);
  const [seedThemeId, setSeedThemeId] = useState<string | null>(null);
  const [attached, setAttached] = useState<AttachedAsset[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const assetsInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      for (const asset of attached) URL.revokeObjectURL(asset.previewUrl);
    };
    // Revoke only on unmount for the current snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const patchAttached = (
    localId: string,
    patch: Partial<AttachedAsset>,
  ) => {
    setAttached((prev) =>
      prev.map((row) => (row.localId === localId ? { ...row, ...patch } : row)),
    );
  };

  const uploadAttached = async (row: AttachedAsset) => {
    patchAttached(row.localId, {
      status: "uploading",
      progress: 0.15,
      error: undefined,
    });
    try {
      const dataUrl = await fileToDataUrl(row.file);
      patchAttached(row.localId, { status: "processing", progress: 1 });
      const result = await createMediaAsset({
        name: row.name,
        dataUrl,
        mimeType: row.type.startsWith("image/") ? row.type : undefined,
        bytes: row.size,
      });
      if (result.success === false) {
        patchAttached(row.localId, {
          status: "error",
          error: result.error,
          progress: 0,
        });
        return;
      }
      patchAttached(row.localId, {
        status: "ready",
        progress: 1,
        assetId: result.asset.id,
        error: undefined,
      });
    } catch (error) {
      patchAttached(row.localId, {
        status: "error",
        error:
          error instanceof Error ? error.message : messages.errors.generic,
        progress: 0,
      });
    }
  };

  useEffect(() => {
    const chips = pickRandomStyles(allStyleThemes(), 8, 8);
    setStyleChips(chips);
    const featured =
      chips.length > 0
        ? chips[Math.floor(Math.random() * chips.length)]!.id
        : null;
    setFeaturedSkillId(featured);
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
  }, [value, rotatingPlaceholder]);

  const addAssetFiles = (files: FileList | File[]) => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    const nextFiles = filterImageFiles(files);
    if (nextFiles.length === 0) {
      toast.error(messages.errors.assetTooLarge);
      return;
    }
    const prev = attached;
    const room = Math.max(0, MAX_ASSETS - prev.length);
    if (room === 0) {
      toast.message(tPrompt("assetAlreadyAdded"));
      return;
    }
    const batch: AttachedAsset[] = [];
    for (const file of nextFiles.slice(0, room)) {
      const dup = prev.some(
        (row) =>
          row.name === file.name &&
          row.file.size === file.size &&
          row.file.lastModified === file.lastModified,
      );
      if (dup) {
        toast.message(tPrompt("assetAlreadyAdded"));
        continue;
      }
      batch.push({
        localId: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        size: file.size,
        type: file.type || "image/png",
        file,
        previewUrl: URL.createObjectURL(file),
        status: "uploading",
        progress: 0.05,
      });
    }
    if (batch.length === 0) return;
    setAttached((rows) => [...rows, ...batch]);
    for (const row of batch) void uploadAttached(row);
  };

  const removeAttached = (localId: string) => {
    setAttached((prev) => {
      const row = prev.find((a) => a.localId === localId);
      if (row) URL.revokeObjectURL(row.previewUrl);
      return prev.filter((a) => a.localId !== localId);
    });
  };

  const openCategory = (
    id: PromptCategoryId,
    seedId: string | null = null,
  ) => {
    if (stylesOpen && activeCategory === id && seedThemeId === seedId) {
      setStylesOpen(false);
      setSeedThemeId(null);
      return;
    }
    setActiveCategory(id);
    setSeedThemeId(seedId);
    setStylesOpen(true);
  };

  const pickSuggestion = (theme: StyleTheme) => {
    setValue(localizeStyleText(theme.text, locale));
    setPreferredStyle(theme.style);
    setActiveCategory(categoryIdForTheme(theme.id));
    setSeedThemeId(null);
    setStylesOpen(false);
    textareaRef.current?.focus();
  };

  const onStyleChipClick = (theme: StyleTheme) => {
    openCategory(categoryIdForTheme(theme.id), theme.id);
  };

  const uploadsBusy = attached.some(
    (row) => row.status === "uploading" || row.status === "processing",
  );

  const openDialog = () => {
    if (topic.length < 2 || busy || uploadsBusy) return;
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    setDialogOpen(true);
  };

  const confirmGenerate = async (values: GenerateDialogValues) => {
    if (topic.length < 2 || busy || uploadsBusy) return;

    const readyIds = attached
      .filter((row) => row.status === "ready" && row.assetId)
      .map((row) => row.assetId!);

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

      if (readyIds.length > 0) {
        stashPendingAssetIds(result.id, readyIds);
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
        flow: "chat",
        thinking,
      });
      useInfinityStore.getState().setCanvasRevealed(false);
      useInfinityStore.getState().setGenerating(false);

      setDialogOpen(false);
      setValue("");
      setPreferredStyle(null);
      setStylesOpen(false);
      for (const asset of attached) URL.revokeObjectURL(asset.previewUrl);
      setAttached([]);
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
  const voiceExpanded =
    voiceBusy ||
    dictate.status === "blocked" ||
    dictate.status === "error";
  const hasTopic = topic.length >= 2;
  const showSend = topic.length > 0;

  return (
    <>
      <div className="mx-auto flex w-full min-w-0 max-w-[48rem] flex-col items-center sm:px-4">
        <h2 className="mb-3 px-1 text-center text-[20px] font-normal tracking-tight text-foreground sm:mb-4 sm:text-[24px]">
          {headline}
        </h2>

        <div className="flex w-full min-w-0 flex-col items-center gap-3 sm:gap-5">
        <div
          className={cn(
            "box-border flex w-full min-w-0 flex-col gap-2 rounded-[28px] bg-background px-2.5 py-2 transition-[box-shadow,border-color] sm:px-3 sm:py-2.5",
            "border border-border/70 shadow-[0_2px_16px_rgb(0_0_0/0.06)]",
            "dark:border-border/50 dark:bg-muted/30 dark:shadow-none",
            "focus-within:border-border focus-within:shadow-[0_2px_20px_rgb(0_0_0/0.08)] dark:focus-within:border-border/60",
          )}
        >
          {attached.length > 0 && !voiceBusy ? (
            <ul className="flex w-full flex-col gap-1.5 px-1.5 pt-0.5">
              {attached.map((asset) => (
                <li key={asset.localId}>
                  <AttachmentChip
                    name={asset.name}
                    size={asset.size}
                    type={asset.type}
                    previewUrl={asset.previewUrl}
                    status={asset.status}
                    progress={asset.progress}
                    error={asset.error}
                    onRemove={
                      busy ? undefined : () => removeAttached(asset.localId)
                    }
                    onRetry={
                      asset.status === "error"
                        ? () => void uploadAttached(asset)
                        : undefined
                    }
                  />
                </li>
              ))}
            </ul>
          ) : null}

          <input
            ref={assetsInputRef}
            type="file"
            accept={ACCEPT_IMAGES}
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) addAssetFiles(e.target.files);
              e.target.value = "";
            }}
          />

          {voiceExpanded ? (
            <div className="flex min-h-12 w-full min-w-0 items-center gap-1 px-0.5 sm:min-h-14">
              <VoiceInput
                align="end"
                className="min-w-0 flex-1"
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
          ) : (
            <div className="flex min-h-12 w-full min-w-0 items-center gap-1 sm:min-h-14 sm:gap-1.5">
              <div className="flex shrink-0 items-center">
                <DropdownMenu open={plusOpen} onOpenChange={setPlusOpen}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="shrink-0 rounded-full text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      aria-label={tPrompt("add")}
                      disabled={busy}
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
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 data-[state=open]:bg-muted/50">
                        <Plug className="size-5 stroke-[1.5] text-muted-foreground" />
                        {tPrompt("connectors")}
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent className="min-w-52 rounded-2xl p-1.5">
                        <DropdownMenuItem
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                          onSelect={() => {
                            window.location.href =
                              "/api/connectors/google-drive/connect";
                          }}
                        >
                          <BrandIcon brand="googledrive" className="size-5" />
                          <span className="flex-1 truncate">
                            {tConnectors("items.google-drive.label")}
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                          onSelect={() => {
                            window.location.href =
                              "/api/connectors/pinterest/connect";
                          }}
                        >
                          <BrandIcon brand="pinterest" className="size-5" />
                          <span className="flex-1 truncate">
                            {tConnectors("items.pinterest.label")}
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                          onSelect={() => {
                            router.push("/studio/connections");
                          }}
                        >
                          <Plug className="size-5 stroke-[1.5] text-muted-foreground" />
                          {tPrompt("manageConnectors")}
                        </DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    <DropdownMenuItem
                      className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                      onSelect={() => {
                        window.setTimeout(
                          () => assetsInputRef.current?.click(),
                          0,
                        );
                      }}
                    >
                      <Shapes className="size-5 stroke-[1.5] text-muted-foreground" />
                      {tPrompt("addAssets")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="relative min-w-0 flex-1 self-center px-1">
                <textarea
                  ref={textareaRef}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  disabled={busy}
                  rows={1}
                  placeholder={rotatingPlaceholder}
                  aria-label={tPrompt("topic")}
                  className="block w-full max-h-40 min-h-12 min-w-0 resize-none overflow-y-auto border-none bg-transparent py-3 text-[15px] leading-normal text-foreground shadow-none outline-none placeholder:text-muted-foreground disabled:opacity-60 sm:min-h-14 sm:py-3.5"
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
              </div>

              <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  aria-pressed={thinking}
                  aria-label={
                    thinking ? tPrompt("thinkingOn") : tPrompt("thinkingOff")
                  }
                  title={tPrompt("thinkingHint")}
                  onClick={() => setThinking((prev) => !prev)}
                  className={cn(
                    "shrink-0 gap-1.5 rounded-full px-2.5 text-[13px] font-normal sm:px-3",
                    thinking
                      ? "bg-muted/50 text-foreground hover:bg-muted/60"
                      : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                  )}
                >
                  <Brain
                    className={cn(
                      "size-5 stroke-[1.5]",
                      thinking
                        ? "text-sky-600 dark:text-sky-400"
                        : "text-muted-foreground",
                    )}
                  />
                  <span className="hidden sm:inline">{tPrompt("think")}</span>
                </Button>
                <VoiceInput
                  align="end"
                  className="shrink-0"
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
                {showSend ? (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className={cn(
                      controlSize,
                      "shrink-0 rounded-full bg-foreground text-background hover:bg-foreground/90 hover:text-background disabled:opacity-40",
                    )}
                    disabled={busy || uploadsBusy || !hasTopic}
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
                ) : (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className={cn(
                      controlSize,
                      "shrink-0 rounded-full bg-land-blue text-white hover:bg-land-blue/90 hover:text-white dark:bg-land-blue dark:hover:bg-land-blue/90",
                    )}
                    disabled={busy}
                    aria-label={tAi("dictate")}
                    onClick={() => {
                      if (busy) return;
                      void dictate.start();
                    }}
                  >
                    <AudioLines className="size-5 stroke-[1.5]" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex w-full min-w-0 flex-col items-center gap-3">
          {stylesOpen ? (
            <StudioPromptStylesPanel
              category={activeCategory}
              seedThemeId={seedThemeId}
              onCategoryChange={(id) => {
                setSeedThemeId(null);
                setActiveCategory(id);
              }}
              onPick={pickSuggestion}
              onClose={() => {
                setStylesOpen(false);
                setSeedThemeId(null);
              }}
            />
          ) : (
            <div className="flex w-full min-w-0 flex-col items-center gap-2">
              {[styleChips.slice(0, 7), styleChips.slice(6, 8)].map(
                (row, rowIndex) => (
                  <div
                    key={rowIndex === 0 ? "styles-row-top" : "styles-row-bottom"}
                    className="flex w-full min-w-0 flex-wrap items-center justify-center gap-2"
                  >
                    {row.map((theme) => {
                      const Icon = styleIcon(theme.style);
                      const active = seedThemeId === theme.id;
                      const featured = featuredSkillId === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          disabled={busy || voiceBusy}
                          onClick={() => onStyleChipClick(theme)}
                          className={cn(
                            "relative inline-flex rounded-full text-[13px] font-normal text-foreground shadow-none transition-colors disabled:opacity-50",
                            featured
                              ? "p-[1.5px]"
                              : cn(
                                  "border border-border/70 bg-background hover:bg-muted/40",
                                  "dark:border-border/50 dark:bg-muted/20 dark:hover:bg-muted/35",
                                  active &&
                                    "border-border bg-muted/50 dark:bg-muted/45",
                                ),
                          )}
                        >
                          {featured ? (
                            <span
                              aria-hidden
                              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
                            >
                              <span className="absolute top-1/2 left-1/2 aspect-square w-[180%] -translate-x-1/2 -translate-y-1/2 animate-[spin_2.2s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_52%,#93c5fd_68%,#3b82f6_82%,#60a5fa_90%,transparent_100%)] motion-reduce:animate-none motion-reduce:bg-sky-400/80" />
                            </span>
                          ) : null}
                          <span
                            className={cn(
                              "relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 sm:gap-2 sm:px-4 sm:py-2",
                              featured
                                ? "bg-background dark:bg-card"
                                : null,
                              featured && active
                                ? "bg-muted/50 dark:bg-muted/45"
                                : null,
                            )}
                          >
                            <Icon className="size-4 stroke-[1.5] text-muted-foreground" />
                            {theme.style}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ),
              )}
            </div>
          )}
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
