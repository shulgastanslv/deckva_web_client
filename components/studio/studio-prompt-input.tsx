"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  createMediaAsset,
  listMediaAssets,
  type MediaAssetListItem,
} from "@/actions/assets";
import { listBrandKits, type BrandKitListItem } from "@/actions/brand-kit";
import { createEmptyCanvas } from "@/actions/canvas";
import { startGenerateCanvas } from "@/actions/generate-canvas";
import {
  AttachmentChip,
  type AttachmentStatus,
} from "@/components/attachment-chip";
import { AuthModal } from "@/components/auth/auth-modal";
import {
  StudioPromptStylesPanel,
  styleIcon,
  type PromptCategoryId,
} from "@/components/studio/studio-prompt-styles-panel";
import { StudioPromptStylesDropdown } from "@/components/studio/studio-prompt-styles-dropdown";
import { VoiceInput } from "@/components/voice-input";
import { BrandIcon } from "@/components/studio/brand-icon";
import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import { AudioLinesIcon as AudioLines } from "@/components/icons/audio-lines";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { BrainIcon as Brain } from "@/components/icons/brain";
import { CheckIcon as Check } from "@/components/icons/check";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { PaperclipIcon as Paperclip } from "@/components/icons/paperclip";
import { PlugIcon as Plug } from "@/components/icons/plug";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { ShapesIcon as Shapes } from "@/components/icons/shapes";
import { SwatchBookIcon as SwatchBook } from "@/components/icons/swatch-book";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import { controlSize } from "@/components/ui/control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDictate } from "@/hooks/use-dictate";
import { useIsPhone } from "@/hooks/use-is-phone";
import {
  displayStyleLabel,
  toAiStyleName,
} from "@/lib/studio/ai-style-label";
import {
  applyCommandToPrompt,
  ChatCommandKind,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { RunKind } from "@/lib/studio/chat-types";
import {
  fileToDataUrl,
  filterImageFiles,
  MAX_ASSETS,
  stashPendingAssetIds,
} from "@/lib/studio/pending-assets";
import { stashStudioIntent } from "@/lib/studio/pending-intent";
import { startSkillCreatorChat } from "@/lib/studio/start-skill-creator";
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
  const tCommands = useTranslations("infinity.generate.commands");
  const tGen = useTranslations("infinity.generate");
  const tAi = useTranslations("editor.ai");

  const localizeMoodStyle = (styleName: string) =>
    displayStyleLabel(styleName, {
      translate: (key) => (tGen.has(key) ? tGen(key) : undefined),
    });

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
  const [plusOpen, setPlusOpen] = useState(false);
  const [shellFocused, setShellFocused] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [stylesOpen, setStylesOpen] = useState(false);
  const [activeCategory, setActiveCategory] =
    useState<PromptCategoryId>("education");
  const [styleChips, setStyleChips] = useState<StyleTheme[]>([]);
  const [featuredSkillId, setFeaturedSkillId] = useState<string | null>(null);
  const [seedThemeId, setSeedThemeId] = useState<string | null>(null);
  const [selectedStyleName, setSelectedStyleName] = useState<string | null>(
    null,
  );
  const [activeCommand, setActiveCommand] = useState<ChatCommand | null>(null);
  const [attached, setAttached] = useState<AttachedAsset[]>([]);
  const [libraryAssets, setLibraryAssets] = useState<MediaAssetListItem[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryLoaded, setLibraryLoaded] = useState(false);
  const [brandKits, setBrandKits] = useState<BrandKitListItem[]>([]);
  const [brandKitsLoading, setBrandKitsLoading] = useState(false);
  const [brandKitsLoaded, setBrandKitsLoaded] = useState(false);
  const brandKitId = useInfinityStore((s) => s.brandKitId);
  const brandKitName = useInfinityStore((s) => s.brandKitName);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const assetsInputRef = useRef<HTMLInputElement>(null);
  const isPhone = useIsPhone();

  useEffect(() => {
    return () => {
      for (const asset of attached) {
        if (asset.previewUrl.startsWith("blob:")) {
          URL.revokeObjectURL(asset.previewUrl);
        }
      }
    };
    // Revoke only on unmount for the current snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const chips = pickRandomStyles(allStyleThemes(), 8, 8);
    setStyleChips(chips);
    const featured =
      chips.length > 0
        ? chips[Math.floor(Math.random() * chips.length)]!.id
        : null;
    setFeaturedSkillId(featured);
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
    if (value.trim() || busy) return;
    const timer = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDER_KEYS.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [value, busy]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    if (isPhone) {
      el.style.height = "24px";
      return;
    }
    el.style.height = "0px";
    const next = Math.min(Math.max(el.scrollHeight, 32), 144);
    el.style.height = `${next}px`;
  }, [value, rotatingPlaceholder, isPhone]);

  const removeAttached = (localId: string) => {
    setAttached((prev) => {
      const row = prev.find((a) => a.localId === localId);
      if (row?.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(row.previewUrl);
      }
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

  const clearActiveCommand = () => {
    setActiveCommand(null);
    setSelectedStyleName(null);
  };

  const pickSuggestion = (theme: StyleTheme) => {
    setValue(localizeStyleText(theme.text, locale));
    // Mood labels (Minimal / Bold / …) are not deckva_ai style ids — leave
    // style null so the server auto-picks, unless the mood maps to a real s_*.
    const aiStyle = toAiStyleName(theme.style);
    setSelectedStyleName(aiStyle);
    setActiveCommand(
      aiStyle
        ? {
            id: `style-${aiStyle}`,
            kind: ChatCommandKind.Style,
            title: localizeMoodStyle(theme.style),
            slash: aiStyle.replace(/^s_/, ""),
            styleName: aiStyle,
            runKind: RunKind.Carousel,
          }
        : null,
    );
    setActiveCategory(categoryIdForTheme(theme.id));
    setSeedThemeId(null);
    setStylesOpen(false);
    setPlusOpen(false);
    textareaRef.current?.focus();
  };

  const onStyleChipClick = (theme: StyleTheme) => {
    openCategory(categoryIdForTheme(theme.id), theme.id);
  };

  const pickStyleCommand = (command: ChatCommand) => {
    setActiveCommand(command);
    setSelectedStyleName(command.styleName ?? null);
    const cleared = applyCommandToPrompt(value);
    const template = command.promptTemplate?.trim();
    setValue(template && !cleared.trim() ? template : cleared);
    setPlusOpen(false);
    textareaRef.current?.focus();
  };

  const intentFromCommand = (command: ChatCommand | null) => {
    if (!command) {
      return {
        styleName: selectedStyleName,
        personalStyleId: null as string | null,
        builtinSlash: null as string | null,
      };
    }
    const isBuiltin =
      command.kind === ChatCommandKind.Image ||
      command.kind === ChatCommandKind.Video ||
      command.kind === ChatCommandKind.Carousel;
    return {
      styleName: command.styleName ?? selectedStyleName,
      personalStyleId: command.personalId ?? null,
      builtinSlash: isBuiltin ? command.slash : null,
    };
  };

  const openSkillCreator = async () => {
    setPlusOpen(false);
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    setBusy(true);
    try {
      const result = await startSkillCreatorChat({
        title: tCommands("skillCreator"),
        language,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      useInfinityStore.getState().setCanvasRevealed(false);
      useInfinityStore.getState().setGenerating(false);
      router.push(
        `/studio/editor?canvas=${encodeURIComponent(result.canvasId)}`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : tCommands("create"),
      );
    } finally {
      setBusy(false);
    }
  };

  const openAttachFiles = () => {
    window.setTimeout(() => assetsInputRef.current?.click(), 0);
  };

  const loadLibraryAssets = async () => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    if (libraryLoading) return;
    setLibraryLoading(true);
    try {
      const result = await listMediaAssets({ take: 24 });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      setLibraryAssets(result.assets);
      setLibraryLoaded(true);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : messages.errors.generic,
      );
    } finally {
      setLibraryLoading(false);
    }
  };

  const loadBrandKits = async () => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    if (brandKitsLoading) return;
    setBrandKitsLoading(true);
    try {
      const result = await listBrandKits();
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      setBrandKits(result.brands);
      setBrandKitsLoaded(true);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : messages.errors.generic,
      );
    } finally {
      setBrandKitsLoading(false);
    }
  };

  const attachLibraryAsset = (asset: MediaAssetListItem) => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    const prev = attached;
    if (prev.some((row) => row.assetId === asset.id)) {
      toast.message(tPrompt("assetAlreadyAdded"));
      return;
    }
    if (prev.length >= MAX_ASSETS) {
      toast.message(tPrompt("assetAlreadyAdded"));
      return;
    }
    setAttached((rows) => [
      ...rows,
      {
        localId: `lib-${asset.id}`,
        name: asset.name,
        size: asset.bytes ?? 0,
        type: asset.mimeType,
        file: new File([], asset.name, { type: asset.mimeType }),
        previewUrl: asset.dataUrl,
        status: "ready",
        progress: 1,
        assetId: asset.id,
      },
    ]);
    setPlusOpen(false);
  };

  /** Upload picked files → blank canvas → drop images on the board. */
  const createCanvasFromFiles = async (files: FileList | File[]) => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    const nextFiles = filterImageFiles(files);
    if (nextFiles.length === 0) {
      toast.error(messages.errors.assetTooLarge);
      return;
    }

    setBusy(true);
    try {
      const assetIds: string[] = [];
      for (const file of nextFiles) {
        const dataUrl = await fileToDataUrl(file);
        const uploaded = await createMediaAsset({
          name: file.name,
          dataUrl,
          mimeType: file.type.startsWith("image/") ? file.type : undefined,
          bytes: file.size,
        });
        if (uploaded.success === false) {
          toast.error(uploaded.error);
          continue;
        }
        assetIds.push(uploaded.asset.id);
      }
      if (assetIds.length === 0) {
        toast.error(messages.errors.generic);
        return;
      }

      const baseName = nextFiles[0]!.name.replace(/\.[^.]+$/, "").trim();
      const title = (baseName || t("homeChrome.addBlank")).slice(0, 120);
      const created = await createEmptyCanvas({ title, isPublic: false });
      if (!created.success) {
        toast.error(messages.errors.createCanvas);
        return;
      }

      stashPendingAssetIds(created.id, assetIds);
      useInfinityStore.getState().setCanvasRevealed(true);
      useInfinityStore.getState().setGenerating(false);
      router.push(`/studio/editor?canvas=${encodeURIComponent(created.id)}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : tPrompt("creatingCanvas"),
      );
    } finally {
      setBusy(false);
    }
  };

  const uploadsBusy = attached.some(
    (row) => row.status === "uploading" || row.status === "processing",
  );

  const startGenerate = async () => {
    if (topic.length < 2 || busy || uploadsBusy) return;
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }

    const readyIds = attached
      .filter((row) => row.status === "ready" && row.assetId)
      .map((row) => row.assetId!);

    const title = topic.slice(0, 120);
    const slidesCount = 6;
    const commandIntent = intentFromCommand(activeCommand);
    const mediaOnly =
      commandIntent.builtinSlash === "image" ||
      commandIntent.builtinSlash === "video";

    setBusy(true);
    try {
      const result = mediaOnly
        ? await createEmptyCanvas({ title, isPublic: false })
        : await startGenerateCanvas({
            topic,
            title,
            language,
            slidesCount,
            styleName: commandIntent.styleName,
            isPublic: false,
          });
      if (!result.success) {
        toast.error(messages.errors.generateCarousel);
        return;
      }

      if (readyIds.length > 0) {
        stashPendingAssetIds(result.id, readyIds);
      }

      const brandState = useInfinityStore.getState();
      stashStudioIntent({
        type: "generate",
        canvasId: result.id,
        topic,
        title: result.title,
        slidesCount,
        styleName: commandIntent.styleName,
        language,
        brand: brandState.brandKitName,
        brandKitId: brandState.brandKitId,
        flow: "chat",
        thinking: mediaOnly ? false : thinking,
        personalStyleId: commandIntent.personalStyleId,
        builtinSlash: commandIntent.builtinSlash,
      });
      useInfinityStore.getState().setCanvasRevealed(false);
      useInfinityStore.getState().setGenerating(false);

      setValue("");
      clearActiveCommand();
      for (const asset of attached) {
        if (asset.previewUrl.startsWith("blob:")) {
          URL.revokeObjectURL(asset.previewUrl);
        }
      }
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
  const showPlaceholder = !value.trim() && !busy && !voiceExpanded;
  // Phone: 4 + 3 (two rows only). Desktop: 6 + 2.
  const styleChipRows = isPhone
    ? [styleChips.slice(0, 4), styleChips.slice(4, 7)]
    : [styleChips.slice(0, 6), styleChips.slice(6, 8)];

  return (
    <>
      <div className="mx-auto flex w-full min-w-0 max-w-[48rem] flex-col items-center px-1 sm:px-4">
        <h2 className="mb-3 px-1 text-center text-[20px] font-normal tracking-tight text-foreground sm:mb-4 sm:text-[24px]">
          {headline}
        </h2>

        <div
          onFocus={() => setShellFocused(true)}
          onBlur={(e) => {
            const next = e.relatedTarget;
            if (next instanceof Node && e.currentTarget.contains(next)) return;
            setShellFocused(false);
          }}
          className={cn(
            "box-border flex w-full min-w-0 flex-col gap-3 rounded-3xl bg-muted/20 px-3 py-3.5 sm:px-3.5 sm:py-4",
            "border border-border/70 transition-[box-shadow] duration-200",
            "dark:border-border/50 dark:bg-muted/40",
            "focus-within:shadow-[0_8px_28px_-12px_color-mix(in_oklab,var(--foreground)_18%,transparent)]",
            shellFocused &&
              "shadow-[0_8px_28px_-12px_color-mix(in_oklab,var(--foreground)_18%,transparent)]",
            "motion-reduce:transition-none motion-reduce:focus-within:shadow-none",
            shellFocused && "motion-reduce:shadow-none",
          )}
        >
          {attached.length > 0 && !voiceBusy ? (
            <ul className="flex w-full flex-col gap-1.5 px-0.5">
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
              if (e.target.files?.length) {
                void createCanvasFromFiles(e.target.files);
              }
              e.target.value = "";
            }}
          />

          {activeCommand && !voiceExpanded ? (
            <div className="flex w-full items-center gap-1 px-0.5">
              <span className="inline-flex min-w-0 max-w-[min(100%,18rem)] items-center gap-1.5 rounded-md bg-muted/50 px-2.5 py-1.5 text-[12px] font-normal text-foreground">
                <BookOpen className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
                <span className="truncate">{activeCommand.title}</span>
              </span>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-7 shrink-0 rounded-full text-muted-foreground"
                aria-label={tGen("clearCommand")}
                disabled={busy}
                onClick={clearActiveCommand}
              >
                <X className="size-3.5 stroke-[1.5]" />
              </Button>
            </div>
          ) : null}

          {voiceExpanded ? (
            <div className="flex w-full min-w-0 items-center gap-1">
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
            <>
              <div className="relative min-w-0 w-full px-0.5 sm:min-h-12 sm:py-1">
                {showPlaceholder ? (
                  <span
                    key={placeholderIndex}
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0.5 top-0 truncate pr-14 text-[15px] leading-6 text-muted-foreground animate-[ui-fade-up_0.35s_ease-out] motion-reduce:animate-none sm:top-1 sm:pr-16"
                  >
                    {rotatingPlaceholder}
                  </span>
                ) : null}
                {showPlaceholder ? (
                  <kbd
                    className="pointer-events-none absolute top-1/2 right-0.5 hidden h-7 -translate-y-1/2 items-center rounded-md border border-border/50 bg-background/80 px-2.5 text-[12px] font-normal text-muted-foreground sm:inline-flex"
                    title={tPrompt("tabAcceptHint")}
                  >
                    {tPrompt("tabAccept")}
                  </kbd>
                ) : null}
                <textarea
                  ref={textareaRef}
                  value={value}
                  onChange={(e) => {
                    const next = e.target.value;
                    setValue(isPhone ? next.replace(/\n/g, " ") : next);
                  }}
                  disabled={busy}
                  rows={1}
                  placeholder=""
                  aria-label={tPrompt("topic")}
                  className={cn(
                    "relative z-[1] block w-full min-w-0 resize-none border-none bg-transparent py-0 text-[15px] leading-6 text-foreground shadow-none outline-none disabled:opacity-60",
                    isPhone
                      ? "h-6 max-h-6 overflow-x-auto overflow-y-hidden"
                      : "min-h-6 max-h-36 overflow-y-auto sm:pr-16",
                  )}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void startGenerate();
                    }
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      void startGenerate();
                    }
                    if (isPhone && e.key === "Enter" && e.shiftKey) {
                      e.preventDefault();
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

              <div className="flex w-full min-w-0 items-center gap-1 sm:gap-1.5">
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
                      <DropdownMenuItem
                        className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                        onSelect={openAttachFiles}
                      >
                        <Paperclip className="size-5 stroke-[1.5] text-muted-foreground" />
                        {tPrompt("addFiles")}
                      </DropdownMenuItem>
                      <DropdownMenuSub
                        onOpenChange={(open) => {
                          if (open && !libraryLoaded) void loadLibraryAssets();
                        }}
                      >
                        <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 data-[state=open]:bg-muted/50">
                          <Shapes className="size-5 stroke-[1.5] text-muted-foreground" />
                          {tPrompt("addAssets")}
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent
                          sideOffset={6}
                          className="w-64 overflow-hidden rounded-2xl p-1.5"
                        >
                          <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-normal uppercase tracking-wide text-muted-foreground">
                            {tPrompt("recentAssets")}
                          </DropdownMenuLabel>
                          {libraryLoading && !libraryLoaded ? (
                            <div className="flex items-center justify-center gap-2 px-2.5 py-6 text-[13px] text-muted-foreground">
                              <Loader2 className="size-4 animate-spin stroke-[1.5]" />
                            </div>
                          ) : libraryAssets.length === 0 ? (
                            <p className="px-2.5 py-3 text-[13px] leading-relaxed text-muted-foreground">
                              {tPrompt("noRecentAssets")}
                            </p>
                          ) : (
                            <div className="max-h-64 overflow-y-auto overscroll-contain">
                              {libraryAssets.map((asset) => {
                                const selected = attached.some(
                                  (row) => row.assetId === asset.id,
                                );
                                return (
                                  <DropdownMenuItem
                                    key={asset.id}
                                    className="cursor-pointer gap-2.5 rounded-md px-2 py-2"
                                    disabled={selected || busy}
                                    onSelect={(event) => {
                                      event.preventDefault();
                                      attachLibraryAsset(asset);
                                    }}
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={asset.dataUrl}
                                      alt=""
                                      className="size-9 shrink-0 rounded-md object-cover bg-muted/40"
                                      draggable={false}
                                    />
                                    <span className="min-w-0 flex-1 truncate text-[13px] font-normal">
                                      {asset.name}
                                    </span>
                                  </DropdownMenuItem>
                                );
                              })}
                            </div>
                          )}
                          <DropdownMenuSeparator className="my-1.5" />
                          <DropdownMenuItem
                            className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                            onSelect={() => {
                              router.push("/studio/assets");
                            }}
                          >
                            <Shapes className="size-5 stroke-[1.5] text-muted-foreground" />
                            {tPrompt("viewAllAssets")}
                          </DropdownMenuItem>
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                      <DropdownMenuSub
                        onOpenChange={(open) => {
                          if (open && !brandKitsLoaded) void loadBrandKits();
                        }}
                      >
                        <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 data-[state=open]:bg-muted/50">
                          <SwatchBook className="size-5 stroke-[1.5] text-muted-foreground" />
                          <span className="min-w-0 flex-1 truncate">
                            {tPrompt("applyBrandKit")}
                          </span>
                          {brandKitName ? (
                            <span className="max-w-[5.5rem] truncate text-[11px] text-muted-foreground">
                              {brandKitName}
                            </span>
                          ) : null}
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent
                          sideOffset={6}
                          className="w-56 overflow-hidden rounded-2xl p-1.5"
                        >
                          <DropdownMenuItem
                            className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                            onSelect={() => {
                              useInfinityStore.getState().setBrandKit(null, null);
                            }}
                          >
                            <span className="flex size-4 shrink-0 items-center justify-center">
                              {!brandKitId ? (
                                <Check className="size-3.5 stroke-[1.5]" />
                              ) : null}
                            </span>
                            {tPrompt("brandKitNone")}
                          </DropdownMenuItem>
                          {brandKitsLoading && !brandKitsLoaded ? (
                            <div className="flex items-center justify-center gap-2 px-2.5 py-6 text-[13px] text-muted-foreground">
                              <Loader2 className="size-4 animate-spin stroke-[1.5]" />
                            </div>
                          ) : brandKits.length === 0 ? (
                            <p className="px-2.5 py-3 text-[13px] leading-relaxed text-muted-foreground">
                              {tPrompt("noBrandKits")}
                            </p>
                          ) : (
                            brandKits.map((brand) => {
                              const selected = brandKitId === brand.id;
                              return (
                                <DropdownMenuItem
                                  key={brand.id}
                                  className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                                  onSelect={() => {
                                    useInfinityStore
                                      .getState()
                                      .setBrandKit(brand.id, brand.name);
                                  }}
                                >
                                  <span className="flex size-4 shrink-0 items-center justify-center">
                                    {selected ? (
                                      <Check className="size-3.5 stroke-[1.5]" />
                                    ) : null}
                                  </span>
                                  <span className="min-w-0 flex-1 truncate text-[13px] font-normal">
                                    {brand.name}
                                  </span>
                                </DropdownMenuItem>
                              );
                            })
                          )}
                          <DropdownMenuSeparator className="my-1.5" />
                          <DropdownMenuItem
                            className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5"
                            onSelect={() => {
                              router.push("/studio/brand-kit");
                            }}
                          >
                            <SwatchBook className="size-5 stroke-[1.5] text-muted-foreground" />
                            {tPrompt("manageBrandKit")}
                          </DropdownMenuItem>
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 data-[state=open]:bg-muted/50">
                          <BookOpen className="size-5 stroke-[1.5] text-muted-foreground" />
                          {tPrompt("skills")}
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent
                          sideOffset={6}
                          className="w-auto overflow-hidden rounded-2xl p-0"
                          onPointerDownCapture={(e) => e.stopPropagation()}
                          onPointerDown={(e) => e.stopPropagation()}
                        >
                          <StudioPromptStylesDropdown
                            activeCommandId={activeCommand?.id ?? null}
                            activeStyleName={selectedStyleName}
                            onPick={pickStyleCommand}
                            onCreate={() => {
                              void openSkillCreator();
                            }}
                          />
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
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
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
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
                        "shrink-0 rounded-full bg-foreground text-background transition-transform hover:bg-foreground/90 hover:text-background active:scale-[0.96] disabled:opacity-40 motion-reduce:transform-none",
                      )}
                      disabled={busy || uploadsBusy || !hasTopic}
                      aria-label={
                        busy ? tPrompt("generating") : tPrompt("generateConfirm")
                      }
                      onClick={() => void startGenerate()}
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
                        "shrink-0 rounded-full bg-land-blue text-white transition-transform hover:bg-land-blue/90 hover:text-white active:scale-[0.96] dark:bg-land-blue dark:hover:bg-land-blue/90 motion-reduce:transform-none",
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
            </>
          )}
        </div>

        <div className="mt-3 flex w-full min-w-0 flex-col items-center gap-2 sm:mt-5">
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
            <div className="flex w-full min-w-0 flex-col items-center gap-2 px-0.5 sm:gap-2.5 sm:px-0">
              {styleChipRows.map((row, rowIndex) => (
                <div
                  key={
                    rowIndex === 0 ? "styles-row-top" : "styles-row-bottom"
                  }
                  className="flex w-full min-w-0 flex-nowrap items-center justify-center gap-2 sm:gap-2.5"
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
                          "relative inline-flex min-w-0 rounded-full text-[13px] font-normal text-foreground shadow-none transition-colors disabled:opacity-50 sm:shrink-0 sm:text-[14px]",
                          // Phone: equal width from a 4-col row so 4+3 never wrap.
                          isPhone
                            ? "w-[calc((100%-1.5rem)/4)] shrink"
                            : "shrink-0",
                          featured
                            ? "p-px"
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
                            <span className="absolute top-1/2 left-1/2 aspect-square w-[180%] -translate-x-1/2 -translate-y-1/2 animate-[spin_3.2s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_58%,rgba(148,163,184,0.22)_72%,rgba(71,85,105,0.85)_86%,transparent_100%)] dark:bg-[conic-gradient(from_0deg,transparent_0_58%,rgba(255,255,255,0.08)_72%,rgba(255,255,255,0.22)_86%,transparent_100%)] motion-reduce:animate-none motion-reduce:bg-slate-500/50 dark:motion-reduce:bg-white/20" />
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            "relative inline-flex w-full min-w-0 items-center justify-center gap-1.5 rounded-full px-2.5 py-2 sm:w-auto sm:gap-2 sm:px-4 sm:py-2.5",
                            featured ? "bg-background dark:bg-card" : null,
                            featured && active
                              ? "bg-muted/50 dark:bg-muted/45"
                              : null,
                          )}
                        >
                          <Icon className="size-4 shrink-0 stroke-[1.5] text-muted-foreground sm:size-[1.125rem]" />
                          <span className="min-w-0 truncate">
                            {localizeMoodStyle(theme.style)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
