"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";

import {
  type MediaAssetListItem,
} from "@/actions/assets";
import { type BrandKitListItem } from "@/actions/brand-kit";
import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import { Button } from "@/components/ui/button";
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
import { usePromptAttachments } from "@/components/studio/prompt-input/use-prompt-attachments";
import { PromptVoiceExpanded } from "@/components/studio/prompt-input/voice-expanded";
import { useDictate } from "@/hooks/use-dictate";
import { useIsPhone } from "@/hooks/use-is-phone";
import { BUILTIN_MEDIA_COMMANDS } from "@/lib/studio/chat-commands";
import type { RunKind } from "@/lib/studio/chat-types";
import {
  promptPlaceholders,
  shufflePlaceholderTitles,
} from "@/lib/studio/prompt-placeholders";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

const DECK_COVERS = [
  "/brand-kit/carousels/deck-daisy.webp",
  "/brand-kit/carousels/deck-eye.webp",
  "/brand-kit/carousels/deck-cat.webp",
  "/brand-kit/carousels/deck-cherries.webp",
  "/brand-kit/carousels/deck-cypress.webp",
  "/brand-kit/carousels/deck-goldfish.webp",
  "/brand-kit/carousels/deck-wave.webp",
  "/brand-kit/carousels/deck-chair.webp",
  "/brand-kit/carousels/deck-dove.webp",
] as const;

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
  const [placeholderTitles, setPlaceholderTitles] = useState<string[]>(() =>
    promptPlaceholders(locale),
  );
  const [activeKind, setActiveKind] = useState<RunKind | null>(null);
  const builtin = BUILTIN_MEDIA_COMMANDS.find(({ kind }) => kind === activeKind);
  const activeCommand = builtin
    ? { ...builtin, title: tHome(`tools.${builtin.kind}`) }
    : null;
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
    setPlaceholderTitles(shufflePlaceholderTitles(promptPlaceholders(locale)));
    setPlaceholderIndex(0);
  }, [locale]);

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
      language,
      activeCommand,
      thinking,
      tPrompt,
      setAuthOpen,
      setBusy,
      setValue,
      clearActiveCommand: () => setActiveKind(null),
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
  const commandChip = activeCommand ? (
    <ActiveCommandChip
      command={activeCommand}
      busy={busy}
      clearLabel={tGen("clearCommand")}
      onClear={() => setActiveKind(null)}
    />
  ) : null;

  const composer = (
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

        {!voiceExpanded && commandChip}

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
              textareaRef={textareaRef}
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

  );

  return (
    <>
      <div ref={heroRef} className="mx-auto flex w-full min-w-0 max-w-[48rem] flex-col items-start px-0 sm:items-center sm:px-4">
        {deckSrc ? (
          <Image
            src={deckSrc}
            alt=""
            width={128}
            height={128}
            unoptimized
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
        {composer}
      </div>

      <StudioHomeTools
        disabled={busy || voiceExpanded}
        activeKind={activeKind}
        onSelectFormat={(kind) => {
          setActiveKind(kind);
          setPlusOpen(false);
          textareaRef.current?.focus({ preventScroll: true });
          textareaRef.current?.scrollIntoView({ block: "center" });
        }}
      />

      {docked && dockHost
        ? createPortal(
            <form
              className="pointer-events-auto flex w-full max-w-[25rem] items-center gap-2 rounded-md bg-foreground p-1.5 dark:bg-muted"
              onSubmit={(event) => {
                event.preventDefault();
                void startGenerate();
              }}
            >
              {commandChip ? (
                <div className="flex max-w-[44%] rounded-md bg-background">
                  {commandChip}
                </div>
              ) : null}
              <input
                value={value}
                disabled={busy}
                onChange={(event) => setValue(event.target.value)}
                placeholder={tHome("dockPlaceholder")}
                aria-label={tPrompt("topic")}
                className="min-w-0 flex-1 bg-transparent pl-2 text-[15px] font-normal text-background outline-none placeholder:text-background/55 disabled:opacity-60 dark:text-foreground dark:placeholder:text-muted-foreground"
              />
              <Button
                type="submit"
                size="icon"
                variant="secondary"
                disabled={busy || uploadsBusy || !hasTopic}
                aria-label={busy ? tPrompt("generating") : tPrompt("generateConfirm")}
                className="bg-background text-foreground hover:bg-background/90 dark:bg-foreground dark:text-background dark:hover:bg-foreground/90"
              >
                <ArrowUp className="size-5 stroke-[1.5]" />
              </Button>
            </form>,
            dockHost,
          )
        : null}

      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
