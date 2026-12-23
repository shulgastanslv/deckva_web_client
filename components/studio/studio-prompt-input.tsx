"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  type MediaAssetListItem,
} from "@/actions/assets";
import { type BrandKitListItem } from "@/actions/brand-kit";
import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import {
  useBrandKitsQuery,
  useMediaAssetsQuery,
} from "@/lib/studio/query-hooks";
import { AuthModal } from "@/components/auth/auth-modal";
import { StudioHomeTools } from "@/components/studio/studio-home-tools";
import { ActiveCommandChip } from "@/components/studio/prompt-input/active-command-chip";
import { AttachedAssetsList } from "@/components/studio/prompt-input/attached-assets-list";
import { ComposerToolbar } from "@/components/studio/prompt-input/composer-toolbar";
import { ACCEPT_IMAGES } from "@/components/studio/prompt-input/constants";
import { PromptTextarea } from "@/components/studio/prompt-input/prompt-textarea";
import { startPromptGenerate } from "@/components/studio/prompt-input/start-generate";
import { PromptStylesFooter } from "@/components/studio/prompt-input/styles-footer";
import { usePromptAttachments } from "@/components/studio/prompt-input/use-prompt-attachments";
import { PromptVoiceExpanded } from "@/components/studio/prompt-input/voice-expanded";
import { useDictate } from "@/hooks/use-dictate";
import { useIsPhone } from "@/hooks/use-is-phone";

const DECK_COVERS = [
  "/brand-kit/carousels/deck-camera.svg",
  "/brand-kit/carousels/deck-chair.svg",
  "/brand-kit/carousels/deck-flight.svg",
  "/brand-kit/carousels/deck-frame.svg",
  "/brand-kit/carousels/deck-layers.svg",
  "/brand-kit/carousels/deck-palette.svg",
  "/brand-kit/carousels/deck-print.svg",
  "/brand-kit/carousels/deck-spark.svg",
  "/brand-kit/carousels/deck-type.svg",
] as const;
import { localizeBuiltinCommands } from "@/lib/studio/chat-commands";
import {
  applyCommandToPrompt,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import {
  placeholderTitlesForStyle,
  shufflePlaceholderTitles,
} from "@/lib/studio/style-chip-themes";
import { writeGenerationPrefs } from "@/lib/studio/generation-prefs";
import { extractSkillFacts } from "@/lib/studio/skill-facts";
import { startSkillCreatorChat } from "@/lib/studio/start-skill-creator";
import { useInfinityStore } from "@/store/useInfinityStore";
import { studioEditorPath } from "@/lib/keys";
import { cn } from "@/lib/utils";

export function StudioPromptInput({
  heroRef,
  docked = false,
  dockHost = null,
}: {
  heroRef?: Ref<HTMLDivElement>;
  docked?: boolean;
  dockHost?: HTMLElement | null;
}) {
  const router = useRouter();
  const locale = useLocale();
  const { data: session, status } = useSession();
  const t = useTranslations("studio");
  const tHome = useTranslations("studio.home");
  const tPrompt = useTranslations("studio.prompt");
  const tConnectors = useTranslations("studio.connectors");
  const tCommands = useTranslations("infinity.generate.commands");
  const tGen = useTranslations("infinity.generate");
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
  const [plusOpen, setPlusOpen] = useState(false);
  const [shellFocused, setShellFocused] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const assetsQuery = useMediaAssetsQuery(status === "authenticated", 24);
  const brandKitsQuery = useBrandKitsQuery(status === "authenticated");
  const [deckSrc, setDeckSrc] = useState<(typeof DECK_COVERS)[number] | null>(
    null,
  );
  const [selectedStyleName, setSelectedStyleName] = useState<string | null>(
    null,
  );
  const [placeholderTitles, setPlaceholderTitles] = useState<string[]>(() =>
    placeholderTitlesForStyle(null, locale),
  );
  const [activeCommand, setActiveCommand] = useState<ChatCommand | null>(null);
  const {
    attached,
    assetsInputRef,
    uploadAttached,
    removeAttached,
    openAttachFiles,
    attachLibraryAsset,
    attachPromptFiles,
    clearAttached,
    uploadsBusy,
  } = usePromptAttachments({
    status,
    setAuthOpen,
    tPrompt,
  });
  const libraryAssets: MediaAssetListItem[] = assetsQuery.data ?? [];
  const libraryLoading = assetsQuery.isLoading;
  const libraryLoaded = assetsQuery.isFetched;
  const brandKits: BrandKitListItem[] = brandKitsQuery.data ?? [];
  const brandKitsLoading = brandKitsQuery.isLoading;
  const brandKitsLoaded = brandKitsQuery.isFetched;
  const brandKitId = useInfinityStore((s) => s.brandKitId);
  const brandKitName = useInfinityStore((s) => s.brandKitName);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isPhone = useIsPhone();

  const language = locale === "en" || locale === "be" ? locale : "ru";
  const whisperLang = locale === "en" ? "english" : "russian";
  const topic = value.trim();

  const dictate = useDictate({
    language: whisperLang,
    onText: (text) => {
      setValue((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
    },
  });

  const rotatingPlaceholder =
    placeholderTitles[placeholderIndex % Math.max(placeholderTitles.length, 1)] ??
    placeholderTitles[0] ??
    "";

  useEffect(() => {
    const index = Math.floor(Math.random() * DECK_COVERS.length);
    setDeckSrc(DECK_COVERS[index] ?? DECK_COVERS[0]);
  }, []);

  useEffect(() => {
    setPlaceholderTitles(
      shufflePlaceholderTitles(placeholderTitlesForStyle(selectedStyleName, locale)),
    );
    setPlaceholderIndex(0);
  }, [selectedStyleName, locale]);

  useEffect(() => {
    if (value.trim() || busy || placeholderTitles.length === 0) return;
    const timer = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholderTitles.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [value, busy, placeholderTitles.length]);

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

  const clearActiveCommand = () => {
    setActiveCommand(null);
    setSelectedStyleName(null);
  };

  const pickStyleCommand = (command: ChatCommand) => {
    setActiveCommand(command);
    const facts = extractSkillFacts(command.promptTemplate);
    const nextStyle = command.styleName ?? facts.styleName ?? null;
    setSelectedStyleName(nextStyle);
    writeGenerationPrefs({
      styleName: nextStyle,
    });
    setValue(applyCommandToPrompt(value));
    setPlusOpen(false);
    textareaRef.current?.focus();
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
      router.push(studioEditorPath(result.canvasId));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : tCommands("create"),
      );
    } finally {
      setBusy(false);
    }
  };

  const loadLibraryAssets = async () => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    await assetsQuery.refetch();
  };

  const loadBrandKits = async () => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    await brandKitsQuery.refetch();
  };

  const startGenerate = () =>
    startPromptGenerate({
      busy,
      uploadsBusy,
      topic,
      status,
      attached,
      selectedStyleName,
      locale,
      language,
      activeCommand,
      thinking,
      tPrompt,
      setAuthOpen,
      setBusy,
      setValue,
      clearActiveCommand,
      clearAttached,
      push: (href) => router.push(href),
    });

  const voiceBusy =
    dictate.status === "listening" || dictate.status === "transcribing";
  const voiceExpanded =
    voiceBusy ||
    dictate.status === "blocked" ||
    dictate.status === "error";
  const hasTopic = topic.length >= 2;
  const showSend = topic.length > 0;
  const showPlaceholder = !value.trim() && !busy && !voiceExpanded;
  const builtinCommands = useMemo(
    () => localizeBuiltinCommands((key) => tCommands(key)),
    [tCommands],
  );

  const composer = (fieldRef: typeof textareaRef): ReactNode => (
    <>
      <div
        onFocus={() => setShellFocused(true)}
        onBlur={(e) => {
          const next = e.relatedTarget;
          if (next instanceof Node && e.currentTarget.contains(next)) return;
          setShellFocused(false);
        }}
        className={cn(
          "box-border flex w-full min-w-0 flex-col gap-3.5 rounded-3xl px-3.5 py-4 sm:gap-3 sm:px-3.5 sm:py-4",
          "transition-colors",
          shellFocused ? "bg-muted/70 dark:bg-muted/60" : "bg-muted/50 dark:bg-muted/40",
        )}
      >
        {attached.length > 0 && !voiceBusy ? (
          <AttachedAssetsList
            attached={attached}
            busy={busy}
            onRemove={removeAttached}
            onRetry={(asset) => void uploadAttached(asset)}
          />
        ) : null}

        {activeCommand && !voiceExpanded ? (
          <ActiveCommandChip
            command={activeCommand}
            busy={busy}
            clearLabel={tGen("clearCommand")}
            onClear={clearActiveCommand}
          />
        ) : null}

        {voiceExpanded ? (
          <PromptVoiceExpanded
            dictate={dictate}
            busy={busy}
            blockedHint={tAi("micBlockedHint")}
            missedHint={tAi("micMissedHint")}
          />
        ) : (
          <>
            <PromptTextarea
              textareaRef={fieldRef}
              value={value}
              busy={busy}
              isPhone={isPhone}
              showPlaceholder={showPlaceholder}
              placeholderIndex={placeholderIndex}
              rotatingPlaceholder={rotatingPlaceholder}
              topicLabel={tPrompt("topic")}
              tabAcceptHint={tPrompt("tabAcceptHint")}
              tabAccept={tPrompt("tabAccept")}
              onChange={setValue}
              onSubmit={() => void startGenerate()}
              onAcceptPlaceholder={() => setValue(rotatingPlaceholder)}
            />

            <ComposerToolbar
              plusOpen={plusOpen}
              onPlusOpenChange={setPlusOpen}
              busy={busy}
              tPrompt={tPrompt}
              tConnectors={tConnectors}
              tAi={tAi}
              openAttachFiles={openAttachFiles}
              libraryLoaded={libraryLoaded}
              libraryLoading={libraryLoading}
              libraryAssets={libraryAssets}
              attached={attached}
              loadLibraryAssets={() => void loadLibraryAssets()}
              attachLibraryAsset={(asset) => {
                if (attachLibraryAsset(asset)) setPlusOpen(false);
              }}
              brandKitsLoaded={brandKitsLoaded}
              brandKitsLoading={brandKitsLoading}
              brandKits={brandKits}
              brandKitId={brandKitId}
              brandKitName={brandKitName}
              loadBrandKits={() => void loadBrandKits()}
              activeCommandId={activeCommand?.id ?? null}
              selectedStyleName={selectedStyleName}
              pickStyleCommand={pickStyleCommand}
              openSkillCreator={() => {
                void openSkillCreator();
              }}
              thinking={thinking}
              onToggleThinking={() => setThinking((prev) => !prev)}
              dictate={dictate}
              showSend={showSend}
              uploadsBusy={uploadsBusy}
              hasTopic={hasTopic}
              onGenerate={() => void startGenerate()}
            />
          </>
        )}
      </div>

      <PromptStylesFooter
        activeCommandId={activeCommand?.id ?? null}
        chipCommands={builtinCommands}
        busy={busy}
        voiceBusy={voiceBusy}
        pickStyleCommand={pickStyleCommand}
      />
    </>
  );

  return (
    <>
      <div ref={heroRef} className="mx-auto flex w-full min-w-0 max-w-[48rem] flex-col items-start px-0 sm:items-center sm:px-4">
        {deckSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={deckSrc}
            alt=""
            width={128}
            height={128}
            draggable={false}
            className="mb-4 size-[8.25rem] select-none object-contain sm:mb-5 sm:size-[7.75rem]"
          />
        ) : (
          <div
            className="mb-4 size-[8.25rem] sm:mb-5 sm:size-[7.75rem]"
            aria-hidden
          />
        )}
        <h2 className="mb-3 w-full px-0 text-left text-[24px] font-normal tracking-tight text-foreground sm:mb-4 sm:px-1 sm:text-center sm:text-[24px]">
          {headline}
        </h2>
        <input
          ref={assetsInputRef}
          type="file"
          accept={ACCEPT_IMAGES}
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              attachPromptFiles(e.target.files);
            }
            e.target.value = "";
          }}
        />
        {composer(textareaRef)}
      </div>

      <StudioHomeTools
        disabled={busy || voiceExpanded}
        onGenerate={(kind) => {
          const command = builtinCommands.find((entry) => entry.kind === kind);
          if (!command) return;
          pickStyleCommand(command);
          textareaRef.current?.scrollIntoView({ block: "center" });
        }}
        onCreateSkill={() => void openSkillCreator()}
      />

      {docked && dockHost
        ? createPortal(
            <form
              className="pointer-events-auto flex h-12 w-full max-w-[25rem] items-center gap-2 rounded-full bg-foreground py-1.5 pl-5 pr-1.5 dark:bg-muted"
              onSubmit={(event) => {
                event.preventDefault();
                void startGenerate();
              }}
            >
              <input
                value={value}
                disabled={busy}
                onChange={(event) => setValue(event.target.value)}
                placeholder={tHome("dockPlaceholder")}
                aria-label={tPrompt("topic")}
                className="min-w-0 flex-1 bg-transparent text-[15px] font-normal text-background outline-none placeholder:text-background/55 disabled:opacity-60 dark:text-foreground dark:placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                disabled={busy || !hasTopic}
                aria-label={tPrompt("topic")}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-background text-foreground disabled:opacity-40 dark:bg-foreground dark:text-background"
              >
                <ArrowUp className="size-4 stroke-[1.5]" />
              </button>
            </form>,
            dockHost,
          )
        : null}

      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
