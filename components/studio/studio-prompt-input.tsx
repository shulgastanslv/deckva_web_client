"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  type MediaAssetListItem,
} from "@/actions/assets";
import { type BrandKitListItem } from "@/actions/brand-kit";
import { type AiStyleInfo } from "@/actions/generate-canvas";
import { type PersonalStyleDto } from "@/actions/personal-styles";
import {
  useAiStylesQuery,
  useBrandKitsQuery,
  useMediaAssetsQuery,
  usePersonalStylesQuery,
} from "@/lib/studio/query-hooks";
import { AuthModal } from "@/components/auth/auth-modal";
import { ActiveCommandChip } from "@/components/studio/prompt-input/active-command-chip";
import { AttachedAssetsList } from "@/components/studio/prompt-input/attached-assets-list";
import { ComposerToolbar } from "@/components/studio/prompt-input/composer-toolbar";
import { ACCEPT_IMAGES, PLACEHOLDER_KEYS } from "@/components/studio/prompt-input/constants";
import { PromptTextarea } from "@/components/studio/prompt-input/prompt-textarea";
import { startPromptGenerate } from "@/components/studio/prompt-input/start-generate";
import { PromptStylesFooter } from "@/components/studio/prompt-input/styles-footer";
import { usePromptAttachments } from "@/components/studio/prompt-input/use-prompt-attachments";
import { PromptVoiceExpanded } from "@/components/studio/prompt-input/voice-expanded";
import { useDictate } from "@/hooks/use-dictate";
import { useIsPhone } from "@/hooks/use-is-phone";
import {
  displayStyleLabel,
  normalizeStyleKey,
} from "@/lib/studio/ai-style-label";
import {
  aiStylesToCommands,
  pickRandomCommands,
} from "@/lib/studio/ai-style-command";
import { fallbackAiStyles } from "@/lib/studio/ai-style-ids";
import { localizeBuiltinCommands } from "@/lib/studio/chat-commands";
import { personalStyleToCommand } from "@/lib/studio/personal-style-command";
import {
  applyCommandToPrompt,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { themesForStyleChip } from "@/lib/studio/style-chip-themes";
import {
  readGenerationPrefs,
  writeGenerationPrefs,
} from "@/lib/studio/generation-prefs";
import { startSkillCreatorChat } from "@/lib/studio/start-skill-creator";
import { useInfinityStore } from "@/store/useInfinityStore";
import { studioEditorPath } from "@/lib/keys";
import { cn } from "@/lib/utils";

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

  const localizeStyle = (name: string, label?: string | null) =>
    displayStyleLabel(name, {
      label,
      translate: (key) => (tGen.has(key) ? tGen(key) : undefined),
    });

  const localizeStyleHint = (name: string, fallback: string | null) => {
    const key = normalizeStyleKey(name);
    if (tGen.has(`styleHints.${key}`)) return tGen(`styleHints.${key}`);
    return fallback;
  };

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
  const [stylesQuery, setStylesQuery] = useState("");
  const aiStylesQuery = useAiStylesQuery();
  const personalStylesQuery = usePersonalStylesQuery();
  const catalogStyles: AiStyleInfo[] =
    aiStylesQuery.data && aiStylesQuery.data.length > 0
      ? aiStylesQuery.data
      : fallbackAiStyles();
  const personalStyles: PersonalStyleDto[] = personalStylesQuery.data ?? [];
  const assetsQuery = useMediaAssetsQuery(status === "authenticated", 24);
  const brandKitsQuery = useBrandKitsQuery(status === "authenticated");
  const [chipIds, setChipIds] = useState<string[]>([]);
  const [featuredChipId, setFeaturedChipId] = useState<string | null>(null);
  const [selectedStyleName, setSelectedStyleName] = useState<string | null>(
    null,
  );
  const [themeId, setThemeId] = useState<string | null>(null);
  const [chipHoverId, setChipHoverId] = useState<string | null>(null);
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

  const clearActiveCommand = () => {
    setActiveCommand(null);
    setSelectedStyleName(null);
    setThemeId(null);
  };

  const pickStyleCommand = (command: ChatCommand) => {
    setActiveCommand(command);
    setSelectedStyleName(command.styleName ?? null);
    const nextThemes = themesForStyleChip(command.styleName ?? command.slash);
    const prefs = readGenerationPrefs();
    const keep =
      prefs.themeId && nextThemes.some((theme) => theme.id === prefs.themeId)
        ? prefs.themeId
        : (nextThemes[0]?.id ?? null);
    setThemeId(keep);
    writeGenerationPrefs({
      themeId: keep,
      styleName: command.styleName ?? null,
    });
    const cleared = applyCommandToPrompt(value);
    const template = command.promptTemplate?.trim();
    setValue(template && !cleared.trim() ? template : cleared);
    setPlusOpen(false);
    setStylesOpen(false);
    setStylesQuery("");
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
      themeId,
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
  const styleCommands = useMemo(
    () =>
      aiStylesToCommands(catalogStyles, {
        localizeStyle,
        localizeHint: localizeStyleHint,
      }),
    // localize helpers close over translations.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalogStyles, tGen],
  );
  const personalCommands = useMemo(
    () => personalStyles.map(personalStyleToCommand),
    [personalStyles],
  );
  const builtinCommands = useMemo(
    () => localizeBuiltinCommands((key) => tCommands(key)),
    [tCommands],
  );
  const chipCommands = useMemo(() => {
    if (styleCommands.length === 0) return [];
    const idsReady =
      chipIds.length > 0 &&
      chipIds.every((id) => styleCommands.some((cmd) => cmd.id === id));
    if (!idsReady) return styleCommands.slice(0, 8);
    return chipIds
      .map((id) => styleCommands.find((cmd) => cmd.id === id))
      .filter((cmd): cmd is ChatCommand => Boolean(cmd));
  }, [chipIds, styleCommands]);

  useEffect(() => {
    if (styleCommands.length === 0) return;
    setChipIds((prev) => {
      const stale =
        prev.length === 0 ||
        prev.some((id) => !styleCommands.some((cmd) => cmd.id === id));
      if (!stale) return prev;
      return pickRandomCommands(styleCommands, 8).map((cmd) => cmd.id);
    });
  }, [styleCommands]);

  useEffect(() => {
    if (chipCommands.length === 0) return;
    if (
      !featuredChipId ||
      !chipCommands.some((cmd) => cmd.id === featuredChipId)
    ) {
      setFeaturedChipId(
        chipCommands[Math.floor(Math.random() * chipCommands.length)]!.id,
      );
    }
  }, [chipCommands, featuredChipId]);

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
            "border border-border/50",
            "dark:border-border/50 dark:bg-muted/40",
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
          stylesOpen={stylesOpen}
          stylesQuery={stylesQuery}
          onStylesQueryChange={setStylesQuery}
          builtinCommands={builtinCommands}
          styleCommands={styleCommands}
          personalCommands={personalCommands}
          activeCommandId={activeCommand?.id ?? null}
          selectedStyleName={selectedStyleName}
          chipCommands={chipCommands}
          featuredChipId={featuredChipId}
          busy={busy}
          voiceBusy={voiceBusy}
          chipHoverId={chipHoverId}
          onChipHoverId={setChipHoverId}
          isPhone={isPhone}
          locale={locale}
          themeId={themeId}
          onThemeIdChange={setThemeId}
          pickStyleCommand={pickStyleCommand}
          openSkillCreator={() => {
            void openSkillCreator();
          }}
          onOpenStyles={() => setStylesOpen(true)}
          allStylesLabel={
            tGen.has("allStyles") ? tGen("allStyles") : tGen("styles")
          }
          themeLabel={tPrompt.has("theme") ? tPrompt("theme") : "Theme"}
        />
      </div>

      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
