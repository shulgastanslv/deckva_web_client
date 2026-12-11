"use client";

import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { ClockIcon as Clock3 } from "@/components/icons/clock";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { PaperclipIcon as Paperclip } from "@/components/icons/paperclip";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { ScrollTextIcon as ScrollText } from "@/components/icons/scroll-text";
import { SearchIcon as Search } from "@/components/icons/search";
import { ShapesIcon as Shapes } from "@/components/icons/shapes";
import { PlugIcon as PlugsIcon } from "@/components/icons/plug";
import { XIcon as X } from "@/components/icons/x";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { VoiceInput } from "@/components/voice-input";
import { useLocalDictate } from "@/components/use-local-dictate";
import { FilesIcon } from "../icons/files";
import { listMediaAssets, type MediaAssetDTO } from "@/actions/assets";
import { disconnectConnectorAction } from "@/actions/connectors";
import {
  invalidateStudioConnectors,
  useAiModels,
  useConnectors,
} from "@/lib/studio/queries";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import {
  readRecentPhotos,
  type RecentPhoto,
} from "@/lib/canvas/recent-photos";
import {
  AiModelIcon,
  BrandIcon,
  resolveBrandFromModelId,
  type BrandKey,
} from "@/components/studio/brand-icon";
import { menuIconClass } from "@/components/canvas/sidebar/sidebar-ui";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { controlH, controlSize } from "@/components/ui/control";
import { mobileGlassSurface } from "@/components/studio/ui/mobile-glass";
import { useIsPhone } from "@/hooks/use-is-phone";
import {
  GenerateOptionsDialog,
  pickRandomHandle,
} from "@/components/studio/create/generate-options-dialog";
import { OutlineReviewDialog } from "@/components/studio/create/outline-review-dialog";
import { ArticleLinkDialog } from "@/components/studio/create/article-link-dialog";
import { SeamlessSplitDialog } from "@/components/studio/create/seamless-split-dialog";
import { outlineFromUrl } from "@/actions/ai";
import type { AiModelInfo, CarouselOutline } from "@/lib/ai/types";
import { LinkIcon as LinkIcon } from "@/components/icons/link";
import { ImagesIcon as Images } from "@/components/icons/images";
import { UploadIcon as Upload } from "@/components/icons/upload";
import { WrenchIcon as Wrench } from "@/components/icons/wrench";
import { useStudioCreate } from "@/components/studio/lib/use-studio-create";
import { trackEvent } from "@/lib/analytics";
import type { ConnectorProviderId } from "@/lib/connectors/types";
import {
  ATTACH_MAX_BYTES,
  IMAGE_ATTACH_MAX_BYTES,
  compressImageDataUrl,
  compressImageFile,
  fileIsImage,
} from "@/lib/image/file-to-data-url";
import {
  applyPromptSkill,
  getPromptSkill,
  listPromptSkillGroups,
  type PromptSkillId,
} from "@/lib/studio/prompt-skills";
import {
  findPromptTopicContinuation,
  listPromptPlaceholderTopics,
} from "@/lib/studio/prompt-placeholder-topics";
import type { StudioPromptSubmit } from "@/lib/studio/generation/types";
import {
  readGenerateDraft,
  writeGenerateDraft,
} from "@/lib/studio/generate-draft";
import { type RatioKey } from "@/lib/types";
import { cn } from "@/lib/utils";
import { StudioPromptSuggestions } from "@/components/studio/start/studio-prompt-suggestions";
import {
  AttachmentChip,
  type AttachmentStatus,
} from "@/components/attachment-chip";
import { ThinkingIndicator } from "@/components/thinking-indicator";

const PROMPT_LANGUAGES = ["ru", "en"] as const;

function FigmaMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 36" className={className} aria-hidden>
      <path fill="#F24E1E" d="M0 6a6 6 0 0 1 6-6h6v12H6A6 6 0 0 1 0 6Z" />
      <path fill="#FF7262" d="M12 0h6a6 6 0 0 1 0 12h-6V0Z" />
      <path fill="#A259FF" d="M0 18a6 6 0 0 1 6-6h6v12H6a6 6 0 0 1-6-6Z" />
      <path fill="#1ABCFE" d="M18 12a6 6 0 1 0 0 12 6 6 0 1 0 0-12Z" />
      <path fill="#0ACF83" d="M6 36a6 6 0 0 0 6-6v-6H6a6 6 0 0 0 0 12Z" />
    </svg>
  );
}

const MODEL_KEY = "studio_ai_model";
const HISTORY_KEY = "studio_prompt_recents";
const MAX_HISTORY = 40;
/** Aesthetic wants ~1–2 photos per slide; keep headroom for a 10-slide run. */
const MAX_ATTACHMENTS = 12;
const MAX_TEXT_CHARS = 4000;

/** Hard minimum for Aesthetic: one image per slide (CTA can reuse placeholders). */
function aestheticMinImages(slides: number) {
  return Math.max(1, Math.min(MAX_ATTACHMENTS, slides));
}

/**
 * Keep accept simple — long MIME/extension lists break the gallery picker
 * on several mobile browsers (Samsung Internet, older Chrome/WebView).
 */
const ATTACH_ACCEPT = "image/*,text/plain,.txt,.md,.markdown,.csv,.heic,.heif";

/** Visually hidden but still “present” for iOS/Android file pickers (`display:none` breaks them). */
const fileInputClass =
  "absolute h-px w-px overflow-hidden border-0 p-0 opacity-0 [clip:rect(0,0,0,0)]";

type ModelFilter = "all" | BrandKey;

type PromptAttachment = {
  id: string;
  name: string;
  kind: "image" | "text";
  /** Image data URL or extracted text body. */
  payload: string;
  size: number;
  type: string;
  status: AttachmentStatus;
  error?: string;
};

const CONNECTORS = [
  {
    id: "google-drive" as const,
    label: "Google Drive",
    brand: "googledrive" as const,
  },
];

/** Match the live catalog versions before the brand fallback. Order matters. */
const MODEL_VOICE_RULES: { test: RegExp; key: string }[] = [
  { test: /opus/i, key: "claudeOpus" },
  { test: /sonnet/i, key: "claudeSonnet" },
  { test: /haiku/i, key: "claudeHaiku" },
  { test: /flash[- ]?lite/i, key: "geminiFlashLite" },
  { test: /gemini[^a-z0-9]*pro|gemini-pro/i, key: "geminiPro" },
  { test: /gemini[^a-z0-9]*flash|gemini-flash(?!-lite)/i, key: "geminiFlash" },
  { test: /deepseek[^a-z0-9]*v3|deepseek-v3/i, key: "deepseekV3" },
  { test: /deepseek/i, key: "deepseekChat" },
  { test: /4o[- ]?mini/i, key: "gpt4oMini" },
  { test: /4\.1[- ]?mini/i, key: "gpt41Mini" },
  { test: /4\.1/i, key: "gpt41" },
  { test: /qwen/i, key: "qwen72b" },
  { test: /llama/i, key: "llama3370b" },
];

function modelVoiceKey(modelId: string, displayName: string) {
  const hay = `${modelId} ${displayName}`;
  return MODEL_VOICE_RULES.find((rule) => rule.test.test(hay))?.key;
}

const PROVIDER_FILTERS: { id: ModelFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "openai", label: "OpenAI" },
  { id: "claude", label: "Claude" },
  { id: "gemini", label: "Gemini" },
  { id: "deepseek", label: "DeepSeek" },
  { id: "mistral", label: "Mistral" },
];

type HistoryEntry = { text: string; at: number };

function parseHistoryEntry(item: unknown): HistoryEntry | null {
  if (typeof item === "string") {
    const text = item.trim();
    return text ? { text, at: 0 } : null;
  }
  if (!item || typeof item !== "object") return null;
  const text = "text" in item && typeof item.text === "string" ? item.text.trim() : "";
  if (!text) return null;
  const at = "at" in item && typeof item.at === "number" ? item.at : 0;
  return { text, at };
}

function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const entries: HistoryEntry[] = [];
    for (const item of parsed) {
      const entry = parseHistoryEntry(item);
      if (!entry || seen.has(entry.text)) continue;
      seen.add(entry.text);
      entries.push(entry);
      if (entries.length >= MAX_HISTORY) break;
    }
    return entries;
  } catch {
    return [];
  }
}

function pushHistory(topic: string): HistoryEntry[] {
  const next = [
    { text: topic, at: Date.now() },
    ...loadHistory().filter((item) => item.text !== topic),
  ].slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function formatHistoryWhen(at: number, locale: string) {
  if (!at) return "";
  const date = new Date(at);
  const sameDay = date.toDateString() === new Date().toDateString();
  return new Intl.DateTimeFormat(
    locale,
    sameDay
      ? { hour: "2-digit", minute: "2-digit" }
      : { day: "numeric", month: "short" },
  ).format(date);
}

async function readTextFile(file: File): Promise<string> {
  const text = await file.text();
  return text.replace(/\s+/g, " ").trim().slice(0, MAX_TEXT_CHARS);
}

function looksLikeHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function StudioPrompt({
  onSubmit,
  disabled,
  busy,
  error,
  initialTopic = "",
  /** External fill (sample prompts) — reapplies whenever `id` changes. */
  fillTopic = null,
  /** External skill pick (home badges) — reapplies whenever `id` changes. */
  fillSkill = null,
  onSkillChange,
}: {
  onSubmit: (input: StudioPromptSubmit) => void | Promise<void>;
  disabled?: boolean;
  busy?: boolean;
  error?: string | null;
  initialTopic?: string;
  fillTopic?: { id: number; text: string } | null;
  fillSkill?: { id: number; skillId: PromptSkillId | null } | null;
  onSkillChange?: (skillId: PromptSkillId | null) => void;
}) {
  const t = useTranslations("studio");
  const tc = useTranslations("common");
  const tVoice = useTranslations("editor.ai");
  const locale = useLocale();
  const queryClient = useQueryClient();
  const create = useStudioCreate();
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const appliedTopic = useRef(false);
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelSearchRef = useRef<HTMLInputElement>(null);
  const promptShellRef = useRef<HTMLDivElement>(null);
  const historyPanelRef = useRef<HTMLDivElement>(null);

  const modelsQuery = useAiModels(signedIn);
  const connectorsQuery = useConnectors(signedIn);
  const models = modelsQuery.data?.models ?? [];
  const connectors = connectorsQuery.data?.connectors ?? [];

  const [value, setValue] = useState(initialTopic);
  const dictate = useLocalDictate((said) => {
    setValue((prev) => (prev.trim() ? `${prev.trim()} ${said}` : said));
  }, locale === "en" ? "english" : "russian");
  const [modelId, setModelId] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyMenuOpen, setHistoryMenuOpen] = useState(false);
  const [modelQuery, setModelQuery] = useState("");
  const [modelFilter, setModelFilter] = useState<ModelFilter>("all");
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const isPhone = useIsPhone();
  const mobilePlus = isPhone === true;
  const [plusOpen, setPlusOpen] = useState(false);
  const [plusPanel, setPlusPanel] = useState<
    "root" | "skills" | "tools" | "connectors" | "assets"
  >("root");
  const [skillGroupId, setSkillGroupId] = useState<string | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [outlineBusy, setOutlineBusy] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [outline, setOutline] = useState<CarouselOutline | null>(null);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [seamlessDialogOpen, setSeamlessDialogOpen] = useState(false);
  const [attachments, setAttachments] = useState<PromptAttachment[]>([]);
  const [thinkStartedAt, setThinkStartedAt] = useState<number | undefined>();
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [attaching, setAttaching] = useState(false);
  const [skillId, setSkillId] = useState<PromptSkillId | null>(null);
  const [language, setLanguage] = useState(() =>
    PROMPT_LANGUAGES.includes(locale as (typeof PROMPT_LANGUAGES)[number])
      ? locale
      : "ru",
  );
  const [aspectRatio, setAspectRatio] = useState<RatioKey>("4:5");
  const [slidesCount, setSlidesCount] = useState(7);
  const [handle, setHandle] = useState<string>(() => pickRandomHandle());
  const [showHandle, setShowHandle] = useState(true);
  const [useBrandKit, setUseBrandKit] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  const [promptFocused, setPromptFocused] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [placeholderReady, setPlaceholderReady] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [connectorBusy, setConnectorBusy] = useState<ConnectorProviderId | null>(
    null,
  );
  const [assetsOpen, setAssetsOpen] = useState(false);
  const [libraryAssets, setLibraryAssets] = useState<MediaAssetDTO[]>([]);
  const [recentPhotos, setRecentPhotos] = useState<RecentPhoto[]>([]);
  const [assetsLoading, setAssetsLoading] = useState(false);
  const skillGroups = useMemo(() => listPromptSkillGroups(), []);

  useEffect(() => {
    if (appliedTopic.current || !initialTopic) return;
    appliedTopic.current = true;
    setValue(initialTopic);
  }, [initialTopic]);

  useEffect(() => {
    if (!fillTopic?.text) return;
    setValue(fillTopic.text);
  }, [fillTopic]);

  useEffect(() => {
    if (!fillSkill) return;
    setSkillId(fillSkill.skillId);
    const skill = getPromptSkill(fillSkill.skillId);
    if (skill) setSlidesCount(skill.slidesCount);
    setSuggestionsOpen(fillSkill.skillId != null);
  }, [fillSkill]);

  useEffect(() => {
    setHistory(loadHistory());
    const draft = readGenerateDraft();
    try {
      const stored = localStorage.getItem(MODEL_KEY);
      if (draft?.modelId) setModelId(draft.modelId);
      else if (stored) setModelId(stored);
    } catch {
      // ignore
    }
    if (draft) {
      setLanguage(draft.language);
      setAspectRatio(draft.aspectRatio);
      setSlidesCount(draft.slidesCount);
      setHandle(draft.handle);
      setShowHandle(draft.showHandle);
      setUseBrandKit(draft.useBrandKit);
      setIsPublic(draft.isPublic === true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restore draft once on mount
  }, []);

  useEffect(() => {
    if (models.length === 0) return;
    setModelId((prev) => {
      if (prev && models.some((m) => m.modelId === prev)) return prev;
      return models[0]?.modelId ?? "";
    });
  }, [models]);

  const placeholderTopics = useMemo(
    () => listPromptPlaceholderTopics(locale),
    [locale],
  );
  const placeholderCount = placeholderTopics.length;

  useEffect(() => {
    if (placeholderCount === 0) return;
    setPlaceholderIndex(Math.floor(Math.random() * placeholderCount));
    setPlaceholderReady(true);
  }, [placeholderCount]);

  useEffect(() => {
    if (
      !placeholderReady ||
      placeholderCount === 0 ||
      value.trim() ||
      promptFocused ||
      disabled ||
      busy
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholderCount);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [
    placeholderReady,
    placeholderCount,
    value,
    promptFocused,
    disabled,
    busy,
  ]);

  const rotatingPlaceholder =
    placeholderTopics[placeholderIndex] ??
    placeholderTopics[0] ??
    t("placeholderCarousel");

  /** Ghost autocomplete while typing — first full topic that continues `value`. */
  const autocompleteTopic = useMemo(
    () => findPromptTopicContinuation(value, locale, placeholderIndex),
    [value, locale, placeholderIndex],
  );

  const acceptTopicSuggestion = (topic: string) => {
    setValue(topic);
    setSuggestionsOpen(false);
    trackEvent("prompt_topic_tab_accept", {
      length: topic.length,
      source: value.trim() ? "autocomplete" : "placeholder",
    });
  };

  useEffect(() => {
    if (!optionsOpen) return;
    writeGenerateDraft({
      language,
      aspectRatio,
      slidesCount,
      handle,
      showHandle,
      modelId: modelId || undefined,
      useBrandKit,
      isPublic,
    });
  }, [
    optionsOpen,
    language,
    aspectRatio,
    slidesCount,
    handle,
    showHandle,
    modelId,
    useBrandKit,
    isPublic,
  ]);

  useEffect(() => {
    if (!assetsOpen) return;
    let cancelled = false;
    setAssetsLoading(true);
    setRecentPhotos(readRecentPhotos().slice(0, 12));
    void listMediaAssets()
      .then((result) => {
        if (cancelled) return;
        if (result.success) setLibraryAssets(result.assets.slice(0, 24));
        else setLibraryAssets([]);
      })
      .catch(() => {
        if (!cancelled) setLibraryAssets([]);
      })
      .finally(() => {
        if (!cancelled) setAssetsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [assetsOpen]);

  useEffect(() => {
    if (!modelMenuOpen) return;
    const id = window.setTimeout(() => modelSearchRef.current?.focus(), 30);
    return () => window.clearTimeout(id);
  }, [modelMenuOpen]);

  const selected = models.find((m) => m.modelId === modelId) ?? models[0];
  const trimmed = value.trim();
  const canSend = trimmed.length >= 2 && !disabled && !busy && !attaching;
  const readyImageCount = attachments.filter(
    (item) => item.kind === "image" && item.status === "ready" && item.payload,
  ).length;

  const filesFull = attaching || attachments.length >= MAX_ATTACHMENTS;

  const closePlusMenu = () => {
    setPlusOpen(false);
    setPlusPanel("root");
    setSkillGroupId(null);
    setAssetsOpen(false);
  };

  const openPlusPanel = (
    panel: "root" | "skills" | "tools" | "connectors" | "assets",
  ) => {
    setPlusPanel(panel);
    setSkillGroupId(null);
    setAssetsOpen(panel === "assets");
  };

  const openAttachPicker = () => {
    const input = fileInputRef.current;
    if (!input || filesFull) return;
    // Same-file re-pick must clear first; do it before opening the sheet.
    input.value = "";
    input.click();
  };

  const onPickFiles = (event: ChangeEvent<HTMLInputElement>) => {
    // Copy before reset — FileList is live on some mobile browsers.
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    closePlusMenu();
    if (files.length === 0) return;
    void addFiles(files);
  };

  const connectorById = useMemo(
    () => new Map(connectors.map((c) => [c.id, c])),
    [connectors],
  );

  const availableFilters = useMemo(() => {
    const present = new Set(
      models.map((m) => resolveBrandFromModelId(m.modelId).key),
    );
    return PROVIDER_FILTERS.filter((item) => {
      if (item.id === "all") return true;
      return present.has(item.id);
    });
  }, [models]);

  const filteredModels = useMemo(() => {
    const q = modelQuery.trim().toLowerCase();
    return models.filter((model) => {
      if (
        modelFilter !== "all" &&
        resolveBrandFromModelId(model.modelId).key !== modelFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        model.displayName.toLowerCase().includes(q) ||
        model.modelId.toLowerCase().includes(q)
      );
    });
  }, [models, modelQuery, modelFilter]);

  const pickModel = (id: string) => {
    setModelId(id);
    try {
      localStorage.setItem(MODEL_KEY, id);
    } catch {
      // ignore
    }
  };

  const modelVoice = (model: AiModelInfo) => {
    const versionKey = modelVoiceKey(model.modelId, model.displayName);
    const brandKey = resolveBrandFromModelId(model.modelId).key;
    if (versionKey && t.has(`prompt.modelVoice.${versionKey}`)) {
      return t(`prompt.modelVoice.${versionKey}`);
    }
    if (t.has(`prompt.modelVoice.${brandKey}`)) {
      return t(`prompt.modelVoice.${brandKey}`);
    }
    return t("prompt.modelVoice.unknown");
  };

  useEffect(() => {
    if (!busy) return;
    setThinkStartedAt(Date.now());
  }, [busy]);

  const addFiles = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;
    setAttaching(true);
    try {
      let next: PromptAttachment[] = [...attachments];
      let seededCover: string | null = null;
      for (const file of Array.from(files)) {
        if (next.length >= MAX_ATTACHMENTS) {
          toast.error(t("prompt.tooManyFiles", { max: MAX_ATTACHMENTS }));
          break;
        }
        const isImage = fileIsImage(file);
        const isText =
          file.type.startsWith("text/") ||
          /\.(txt|md|markdown|csv)$/i.test(file.name);

        if (!isImage && !isText) {
          toast.error(t("prompt.unsupportedFile", { name: file.name }));
          continue;
        }
        const sizeLimit = isImage ? IMAGE_ATTACH_MAX_BYTES : ATTACH_MAX_BYTES;
        if (file.size > sizeLimit) {
          toast.error(
            t("prompt.fileTooLarge", {
              name: file.name,
              max: Math.round(sizeLimit / (1024 * 1024)),
            }),
          );
          continue;
        }

        const id = `${file.name}-${file.size}-${Date.now()}-${next.length}`;
        const pending: PromptAttachment = {
          id,
          name: file.name,
          kind: isImage ? "image" : "text",
          payload: "",
          size: file.size,
          type: file.type || (isText ? "text/plain" : "application/octet-stream"),
          status: "processing",
        };
        next = [...next, pending];
        setAttachments(next);

        try {
          if (isImage) {
            const dataUrl = await compressImageFile(file);
            next = next.map((item) =>
              item.id === id
                ? { ...item, payload: dataUrl, status: "ready" }
                : item,
            );
            if (!seededCover) seededCover = dataUrl;
          } else {
            const body = await readTextFile(file);
            next = next.map((item) =>
              item.id === id
                ? body
                  ? { ...item, payload: body, status: "ready" }
                  : {
                      ...item,
                      status: "error",
                      error: t("prompt.emptyFile", { name: file.name }),
                    }
                : item,
            );
            if (!body) toast.error(t("prompt.emptyFile", { name: file.name }));
          }
        } catch (err) {
          const message =
            err instanceof Error ? err.message : t("prompt.attachFailed");
          next = next.map((item) =>
            item.id === id ? { ...item, status: "error", error: message } : item,
          );
          toast.error(message);
        }
        setAttachments(next);
      }
      if (seededCover && !coverUrl) setCoverUrl(seededCover);
      trackEvent("prompt_files_attached", {
        count: next.filter((item) => item.status === "ready").length,
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : t("prompt.attachFailed"),
      );
    } finally {
      setAttaching(false);
    }
  };

  const addAssetAttachment = (item: {
    id: string;
    name: string;
    dataUrl: string;
  }) => {
    if (attachments.length >= MAX_ATTACHMENTS) {
      toast.error(t("prompt.tooManyFiles", { max: MAX_ATTACHMENTS }));
      return;
    }
    if (attachments.some((a) => a.payload === item.dataUrl)) {
      toast.message(t("prompt.assetAlreadyAdded"));
      return;
    }
    setAttachments((prev) => [
      ...prev,
      {
        id: `asset-${item.id}-${Date.now()}`,
        name: item.name,
        kind: "image",
        payload: item.dataUrl,
        size: item.dataUrl.length,
        type: "image/png",
        status: "ready",
      },
    ]);
    if (!coverUrl) setCoverUrl(item.dataUrl);
    closePlusMenu();
    trackEvent("prompt_asset_attached", { source: "library" });
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const removed = prev.find((item) => item.id === id);
      if (removed?.kind === "image" && removed.payload === coverUrl) {
        const nextImage = prev.find(
          (item) => item.id !== id && item.kind === "image",
        );
        setCoverUrl(nextImage?.payload ?? null);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const pickSkill = (id: PromptSkillId | null) => {
    setSkillId(id);
    onSkillChange?.(id);
    const skill = getPromptSkill(id);
    if (skill) setSlidesCount(skill.slidesCount);
    setSuggestionsOpen(id != null);
  };

  const connectProvider = (id: ConnectorProviderId) => {
    trackEvent("connector_connect_clicked", {
      provider: id,
      source: "prompt_menu",
    });
    window.location.href = `/api/connectors/${id}/connect`;
  };

  const disconnectProvider = async (id: ConnectorProviderId) => {
    setConnectorBusy(id);
    try {
      const res = await disconnectConnectorAction(id);
      if (res.success === false) {
        toast.error(res.error);
        return;
      }
      void invalidateStudioConnectors(queryClient);
      trackEvent("connector_disconnected", {
        provider: id,
        source: "prompt_menu",
      });
      toast.success(t("prompt.disconnected", { name: providerLabel(id) }));
    } finally {
      setConnectorBusy(null);
    }
  };

  const openOptions = () => {
    if (!canSend) return;
    if (skillId === "aesthetic") {
      const needed = aestheticMinImages(slidesCount);
      if (readyImageCount < needed) {
        toast.error(
          t("prompt.aestheticNeedsImages", {
            count: needed,
            max: Math.min(MAX_ATTACHMENTS, needed * 2),
          }),
        );
        return;
      }
    }
    setHandle(pickRandomHandle());
    setOptionsOpen(true);
  };

  const confirmGenerate = () => {
    if (!canSend) return;

    const readyAttachments = attachments.filter(
      (item) => item.status === "ready" && item.payload,
    );
    const trimmed = value.trim();
    if (looksLikeHttpUrl(trimmed)) {
      void (async () => {
        setOutlineBusy(true);
        try {
          const result = await outlineFromUrl({
            url: trimmed,
            language,
            slidesCount,
            modelId: selected?.modelId,
          });
          if (result.success === false) {
            toast.error(result.error);
            return;
          }
          setOutline(result.data);
          setOptionsOpen(false);
          setOutlineOpen(true);
        } catch (err) {
          toast.error(
            err instanceof Error ? err.message : "Couldn't build an outline",
          );
        } finally {
          setOutlineBusy(false);
        }
      })();
      return;
    }
    void submitGenerated(readyAttachments);
  };

  const confirmOutline = (next: CarouselOutline) => {
    setOutlineOpen(false);
    setOutline(next);
    setValue(next.topic || next.title || value);
    setSlidesCount(Math.min(10, Math.max(1, next.slides.length || slidesCount)));
    const readyAttachments = attachments.filter(
      (item) => item.status === "ready" && item.payload,
    );
    void submitGenerated(readyAttachments, {
      topicOverride: next.topic || next.title,
      outlineSeed: next.seedText,
      outlinePack: {
        caption: next.caption,
        hashtags: next.hashtags,
        cta: next.cta,
      },
    });
  };

  const submitGenerated = async (
    readyAttachments: PromptAttachment[],
    extras?: {
      topicOverride?: string;
      outlineSeed?: string;
      outlinePack?: { caption: string; hashtags: string[]; cta: string };
      skillOverride?: PromptSkillId;
      useBrandKitOverride?: boolean;
    },
  ) => {
    const trimmed = value.trim();
    const attachmentSeed = readyAttachments
      .filter((a) => a.kind === "text")
      .map((a) => `Attached “${a.name}”: ${a.payload}`)
      .join("\n\n");
    const packSeed = extras?.outlinePack
      ? [
          extras.outlinePack.caption
            ? `Caption draft: ${extras.outlinePack.caption}`
            : "",
          extras.outlinePack.cta ? `CTA: ${extras.outlinePack.cta}` : "",
          extras.outlinePack.hashtags.length
            ? `Hashtags: ${extras.outlinePack.hashtags.map((tag) => `#${tag}`).join(" ")}`
            : "",
        ]
          .filter(Boolean)
          .join("\n")
      : "";
    const seedText = [extras?.outlineSeed, packSeed, attachmentSeed]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, 8000);
    const attachedImages = readyAttachments
      .filter((a) => a.kind === "image")
      .map((a) => a.payload)
      .filter(Boolean);
    setAttaching(true);
    let images: string[];
    let sentAttachments: PromptAttachment[];
    let cover: string | undefined;
    try {
      const cache = new Map<string, Promise<string>>();
      const compress = (src: string) => {
        let pending = cache.get(src);
        if (!pending) {
          pending = compressImageDataUrl(src);
          cache.set(src, pending);
        }
        return pending;
      };
      const compressedImages = await Promise.all(attachedImages.map(compress));
      sentAttachments = await Promise.all(
        readyAttachments.map(async (item) =>
          item.kind === "image"
            ? { ...item, payload: await compress(item.payload) }
            : item,
        ),
      );
      const rawCover = coverUrl?.trim() || attachedImages[0] || "";
      cover = rawCover ? await compress(rawCover) : compressedImages[0];
      images = [
        ...(cover ? [cover] : []),
        ...compressedImages.filter((url) => url !== cover),
      ];
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("prompt.attachFailed"));
      setAttaching(false);
      return;
    }
    setAttaching(false);
    if (skillId === "aesthetic") {
      const needed = aestheticMinImages(slidesCount);
      if (images.length < needed) {
        toast.error(
          t("prompt.aestheticNeedsImages", {
            count: needed,
            max: Math.min(MAX_ATTACHMENTS, needed * 2),
          }),
        );
        return;
      }
    }
    // Skill structure is applied on the AI server via skillId; slidesCount
    // comes from the dialog control (skill pick seeds the default).
    const topicForRun = (extras?.topicOverride || trimmed).trim();
    const activeSkill = extras?.skillOverride ?? skillId;
    const activeBrandKit = extras?.useBrandKitOverride ?? useBrandKit;
    const shaped = applyPromptSkill(topicForRun, activeSkill);

    setHistory(pushHistory(topicForRun));
    setOptionsOpen(false);
    writeGenerateDraft({
      language,
      aspectRatio,
      slidesCount,
      handle,
      showHandle,
      modelId: selected?.modelId,
      useBrandKit: activeBrandKit,
      isPublic,
    });
    trackEvent("prompt_submitted", {
      hasCover: Boolean(cover),
      attachments: sentAttachments.length,
      images: images.length,
      language,
      aspectRatio,
      slidesCount,
      skillId: activeSkill ?? shaped.skillId ?? null,
      useBrandKit: activeBrandKit,
    });
    void onSubmit({
      topic: topicForRun,
      modelId: selected?.modelId,
      cover,
      skillId: shaped.skillId ?? activeSkill ?? undefined,
      slidesCount: extras?.outlineSeed
        ? Math.min(10, Math.max(1, outline?.slides.length || slidesCount))
        : slidesCount,
      language,
      handle: showHandle ? handle : undefined,
      showHandle,
      aspectRatio,
      seedText: seedText || undefined,
      images,
      attachments: sentAttachments.map((a) => ({
        name: a.name,
        kind: a.kind,
        payload: a.payload,
      })),
      useBrandKit: activeBrandKit,
      isPublic,
    });
  };

  const openHistory = () => {
    if (history.length === 0 || disabled || busy || value.trim()) return;
    setHistoryMenuOpen(true);
  };

  const closeHistory = () => {
    setHistoryMenuOpen(false);
  };

  const recentHistoryItems = useMemo(() => {
    const today = startOfToday();
    const items = history.slice(0, 8);
    const groups: Array<{
      id: "today" | "earlier";
      label: string;
      items: HistoryEntry[];
    }> = [];
    const todayItems = items.filter((entry) => entry.at >= today);
    const earlierItems = items.filter((entry) => entry.at < today);
    if (todayItems.length > 0) {
      groups.push({
        id: "today",
        label: t("prompt.historyToday"),
        items: todayItems,
      });
    }
    if (earlierItems.length > 0) {
      groups.push({
        id: "earlier",
        label: t("prompt.historyEarlier"),
        items: earlierItems,
      });
    }
    return groups;
  }, [history, t]);

  useEffect(() => {
    if (!historyMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (promptShellRef.current?.contains(target)) return;
      if (historyPanelRef.current?.contains(target)) return;
      closeHistory();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [historyMenuOpen]);

  return (
    <div className="w-full space-y-3">
      <div className="relative">
      <div
        ref={promptShellRef}
        className="rounded-3xl bg-muted/50 p-2 transition-colors focus-within:bg-muted/55 dark:bg-muted/50 dark:focus-within:bg-muted/45"
      >
        {(attachments.length > 0 || skillId) && (
          <div className="flex min-w-0 flex-wrap gap-1.5 px-2.5 pt-2">
            {skillId ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-md bg-muted/50 px-2 text-[12px] font-medium text-foreground">
                    <ScrollText className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">
                      {t(`prompt.skillItems.${skillId}.label`)}
                    </span>
                    <button
                      type="button"
                      aria-label={tc("close")}
                      className="rounded-md p-0.5 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      onClick={() => pickSkill(null)}
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  sideOffset={6}
                  className="max-w-64 text-left"
                >
                  {t(`prompt.skillItems.${skillId}.hint`)}
                </TooltipContent>
              </Tooltip>
            ) : null}
            {attachments.map((file) => (
              <AttachmentChip
                key={file.id}
                name={file.name}
                size={file.size}
                type={file.type}
                previewUrl={
                  file.kind === "image" && file.payload ? file.payload : undefined
                }
                status={file.status}
                error={file.error}
                onRemove={() => removeAttachment(file.id)}
              />
            ))}
          </div>
        )}

        {busy ? (
          <div className="px-3.5 pt-3">
            <ThinkingIndicator
              variant="orbit"
              status="running"
              label={t("prompt.generating")}
              startedAt={thinkStartedAt}
            />
          </div>
        ) : null}

        <div className="relative">
          {!value.trim() ? (
            <span
              key={placeholderIndex}
              aria-hidden
              className="pointer-events-none absolute inset-x-3.5 top-3 z-[1] text-[15px] leading-relaxed animate-[ui-fade-in_320ms_ease-out_both] motion-reduce:animate-none"
            >
              <span className="text-muted-foreground">{rotatingPlaceholder}</span>
              <kbd
                title={t("prompt.tabAcceptHint")}
                className="ml-2 inline-flex h-5 translate-y-[-1px] items-center rounded-md border border-border/50 bg-muted/50 px-1.5 align-middle text-[11px] font-normal text-muted-foreground"
              >
                {t("prompt.tabAccept")}
              </kbd>
            </span>
          ) : autocompleteTopic ? (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-3.5 top-3 z-[1] whitespace-pre-wrap break-words text-[15px] leading-relaxed"
            >
              <span className="text-transparent">{value}</span>
              <span className="text-muted-foreground/40">
                {autocompleteTopic.slice(value.length)}
              </span>
              <kbd className="ml-2 inline-flex h-5 translate-y-[-1px] items-center rounded-md border border-border/50 bg-muted/50 px-1.5 align-middle text-[11px] font-normal text-muted-foreground/70">
                {t("prompt.tabAccept")}
              </kbd>
            </span>
          ) : null}
          <textarea
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (historyMenuOpen) closeHistory();
            }}
            onFocus={() => {
              setPromptFocused(true);
              openHistory();
            }}
            onClick={openHistory}
            onBlur={() => setPromptFocused(false)}
            onPaste={(e) => {
              const files = Array.from(e.clipboardData?.files ?? []).filter(
                (file) =>
                  fileIsImage(file) ||
                  file.type.startsWith("text/") ||
                  /\.(txt|md|markdown|csv)$/i.test(file.name),
              );
              if (files.length === 0) return;
              e.preventDefault();
              void addFiles(files);
            }}
            onKeyDown={(e) => {
              if (e.key === "Tab" && !e.shiftKey && !e.altKey && !e.metaKey) {
                if (!value.trim()) {
                  e.preventDefault();
                  acceptTopicSuggestion(rotatingPlaceholder);
                  return;
                }
                if (autocompleteTopic) {
                  e.preventDefault();
                  acceptTopicSuggestion(autocompleteTopic);
                  return;
                }
              }
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                openOptions();
              }
            }}
            rows={2}
            disabled={disabled || busy}
            placeholder=""
            aria-label={rotatingPlaceholder}
            className={cn(
              "relative z-[2] field-sizing-content min-h-[88px] max-h-[160px] w-full resize-none overflow-y-auto bg-transparent px-3.5 pt-3 pb-2 text-[15px] leading-relaxed text-foreground outline-none",
              "disabled:cursor-not-allowed disabled:opacity-60",
            )}
          />
        </div>

        <div className="flex items-center justify-between gap-2 px-1.5 pb-1">
          <div className="flex min-w-0 items-center gap-1">
            <input
              ref={fileInputRef}
              id={fileInputId}
              type="file"
              multiple
              accept={ATTACH_ACCEPT}
              className={fileInputClass}
              tabIndex={-1}
              aria-hidden
              onChange={onPickFiles}
            />
            <DropdownMenu
              open={plusOpen}
              onOpenChange={(open) => {
                setPlusOpen(open);
                if (!open) {
                  setPlusPanel("root");
                  setSkillGroupId(null);
                  setAssetsOpen(false);
                }
              }}
            >
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  disabled={disabled || busy}
                  aria-label={t("prompt.add")}
                  className={cn(
                    controlSize,
                    "inline-flex items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted/60 disabled:opacity-50",
                  )}
                >
                  <Plus className={menuIconClass} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                side="top"
                sideOffset={8}
                collisionPadding={12}
                className="w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl p-1.5"
                onCloseAutoFocus={(event) => event.preventDefault()}
              >
                {/* Shared: add files */}
                {(!mobilePlus || plusPanel === "root") && (
                  <>
                    <DropdownMenuItem
                      disabled={filesFull}
                      className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                      onSelect={(event) => {
                        event.preventDefault();
                        openAttachPicker();
                      }}
                    >
                      <FilesIcon className="size-5" />
                      <span className="flex min-w-0 flex-col items-start">
                        <span>{t("prompt.addFiles")}</span>
                        <span className="text-[11px] font-normal text-muted-foreground">
                          {t("prompt.fileSizeHint")}
                        </span>
                      </span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1 bg-border/50" />
                  </>
                )}

                {/* Mobile: drill-down panels */}
                {mobilePlus ? (
                  <>
                    {plusPanel !== "root" ? (
                      <button
                        type="button"
                        className="mb-1 flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[13px] font-normal text-foreground hover:bg-muted/50"
                        onClick={() => {
                          if (skillGroupId) {
                            setSkillGroupId(null);
                            return;
                          }
                          openPlusPanel("root");
                        }}
                      >
                        <ChevronLeft className="size-3.5 shrink-0" />
                        <span className="min-w-0 flex-1 truncate text-left">
                          {skillGroupId
                            ? t(`prompt.skillGroups.${skillGroupId}`)
                            : plusPanel === "skills"
                              ? t("prompt.skills")
                              : plusPanel === "tools"
                                ? t("prompt.tools")
                                : plusPanel === "connectors"
                                  ? t("prompt.connectors")
                                  : t("prompt.addAssets")}
                        </span>
                      </button>
                    ) : null}

                    {plusPanel === "root"
                      ? (
                          [
                            {
                              id: "skills" as const,
                              icon: <ScrollText className={menuIconClass} />,
                              label: t("prompt.skills"),
                            },
                            {
                              id: "tools" as const,
                              icon: <Wrench className={menuIconClass} />,
                              label: t("prompt.tools"),
                            },
                            {
                              id: "connectors" as const,
                              icon: <PlugsIcon className={menuIconClass} />,
                              label: t("prompt.connectors"),
                            },
                            {
                              id: "assets" as const,
                              icon: <Shapes className={menuIconClass} />,
                              label: t("prompt.addAssets"),
                            },
                          ] as const
                        ).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal text-foreground hover:bg-muted/50"
                            onClick={() => openPlusPanel(item.id)}
                          >
                            {item.icon}
                            <span className="min-w-0 flex-1 text-left">
                              {item.label}
                            </span>
                            <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                          </button>
                        ))
                      : null}

                    {plusPanel === "skills" && !skillGroupId
                      ? skillGroups.map((group) => {
                          const groupActive = group.skills.some(
                            (s) => s.id === skillId,
                          );
                          if (group.skills.length === 1) {
                            const skill = group.skills[0]!;
                            const active = skillId === skill.id;
                            return (
                              <DropdownMenuItem
                                key={group.id}
                                className={cn(
                                  "cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50",
                                  active && "bg-muted/50",
                                )}
                                onSelect={() => {
                                  const next =
                                    skillId === skill.id ? null : skill.id;
                                  pickSkill(next);
                                  trackEvent("prompt_skill_selected", {
                                    skillId: next,
                                  });
                                  closePlusMenu();
                                }}
                              >
                                <span className="min-w-0 flex-1">
                                  <span className="block text-foreground">
                                    {t(`prompt.skillItems.${skill.id}.label`)}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                                    {t(`prompt.skillItems.${skill.id}.hint`)}
                                  </span>
                                </span>
                                {active ? (
                                  <Check className="size-4 shrink-0 text-foreground" />
                                ) : null}
                              </DropdownMenuItem>
                            );
                          }
                          return (
                            <button
                              key={group.id}
                              type="button"
                              className={cn(
                                "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal text-foreground hover:bg-muted/50",
                                groupActive && "bg-muted/40",
                              )}
                              onClick={() => setSkillGroupId(group.id)}
                            >
                              <span className="min-w-0 flex-1 text-left">
                                {t(`prompt.skillGroups.${group.id}`)}
                              </span>
                              <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                            </button>
                          );
                        })
                      : null}

                    {plusPanel === "skills" && skillGroupId
                      ? skillGroups
                          .find((group) => group.id === skillGroupId)
                          ?.skills.map((skill) => {
                            const active = skillId === skill.id;
                            return (
                              <DropdownMenuItem
                                key={skill.id}
                                className={cn(
                                  "cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50",
                                  active && "bg-muted/50",
                                )}
                                onSelect={() => {
                                  const next =
                                    skillId === skill.id ? null : skill.id;
                                  pickSkill(next);
                                  trackEvent("prompt_skill_selected", {
                                    skillId: next,
                                  });
                                  closePlusMenu();
                                }}
                              >
                                <span className="min-w-0 flex-1">
                                  <span className="block text-foreground">
                                    {t(`prompt.skillItems.${skill.id}.label`)}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                                    {t(`prompt.skillItems.${skill.id}.hint`)}
                                  </span>
                                </span>
                                {active ? (
                                  <Check className="size-4 shrink-0 text-foreground" />
                                ) : null}
                              </DropdownMenuItem>
                            );
                          })
                      : null}

                    {plusPanel === "tools" ? (
                      <>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                          onSelect={() => {
                            closePlusMenu();
                            setLinkDialogOpen(true);
                          }}
                        >
                          <LinkIcon className={menuIconClass} />
                          <span className="min-w-0 flex-1 text-left">
                            <span className="block text-foreground">
                              {t("prompt.fromLink")}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">
                              {t("prompt.fromLinkHint")}
                            </span>
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                          onSelect={() => {
                            closePlusMenu();
                            setSeamlessDialogOpen(true);
                          }}
                        >
                          <Images className={menuIconClass} />
                          <span className="min-w-0 flex-1 text-left">
                            <span className="block text-foreground">
                              {t("prompt.seamlessSplit")}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">
                              {t("prompt.seamlessSplitHint")}
                            </span>
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                          onSelect={() => {
                            closePlusMenu();
                            create.openFigmaImport();
                          }}
                        >
                          <FigmaMark className="h-5 w-[14px] shrink-0" />
                          <span className="min-w-0 flex-1 text-left">
                            <span className="block text-foreground">
                              {t("prompt.importFigma")}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">
                              {t("prompt.importFigmaHint")}
                            </span>
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                          onSelect={() => {
                            closePlusMenu();
                            create.openJsonImport();
                          }}
                        >
                          <Upload className={menuIconClass} />
                          <span className="min-w-0 flex-1 text-left">
                            <span className="block text-foreground">
                              {t("prompt.importJson")}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">
                              {t("prompt.importJsonHint")}
                            </span>
                          </span>
                        </DropdownMenuItem>
                      </>
                    ) : null}

                    {plusPanel === "connectors" ? (
                      <>
                        {CONNECTORS.map((item) => {
                          const state = connectorById.get(item.id);
                          const connected = state?.status === "connected";
                          const needsReconnect =
                            state?.status === "error" ||
                            state?.status === "expired";
                          return (
                            <div
                              key={item.id}
                              className="flex items-center gap-2.5 rounded-md px-2 py-2"
                            >
                              <BrandIcon brand={item.brand} />
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-[13px] font-medium text-foreground">
                                  {item.label}
                                </div>
                                {connected && state?.displayName ? (
                                  <div className="truncate text-[11px] text-muted-foreground">
                                    {state.displayName}
                                  </div>
                                ) : needsReconnect ? (
                                  <div className="text-[11px] text-destructive">
                                    {t(
                                      `prompt.connectorStatus.${state.status}`,
                                    )}
                                  </div>
                                ) : null}
                              </div>
                              {connected ? (
                                <button
                                  type="button"
                                  disabled={connectorBusy === item.id}
                                  className="h-7 shrink-0 rounded-md bg-muted/40 px-2.5 text-[12px] font-medium text-foreground hover:bg-muted/60 disabled:opacity-50"
                                  onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    void disconnectProvider(item.id);
                                  }}
                                >
                                  {connectorBusy === item.id ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : (
                                    t("prompt.disconnect")
                                  )}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="h-7 shrink-0 rounded-md bg-muted/40 px-2.5 text-[12px] font-medium text-foreground hover:bg-muted/60"
                                  onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    connectProvider(item.id);
                                  }}
                                >
                                  {needsReconnect
                                    ? t("prompt.reconnect")
                                    : t("prompt.connect")}
                                </button>
                              )}
                            </div>
                          );
                        })}
                        <DropdownMenuItem
                          asChild
                          className="mt-1 rounded-md px-2.5 py-2 text-[13px]"
                        >
                          <Link href="/studio/connectors">
                            {t("prompt.manageConnectors")}
                          </Link>
                        </DropdownMenuItem>
                      </>
                    ) : null}

                    {plusPanel === "assets" ? (
                      <>
                        <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-normal text-muted-foreground">
                          {t("prompt.recentAssets")}
                        </DropdownMenuLabel>
                        {assetsLoading ? (
                          <div className="flex items-center justify-center gap-2 px-2.5 py-6 text-[12px] text-muted-foreground">
                            <Loader2 className="size-3.5 animate-spin" />
                            {tc("loading")}
                          </div>
                        ) : libraryAssets.length === 0 &&
                          recentPhotos.length === 0 ? (
                          <div className="px-2.5 py-4 text-[12px] leading-snug text-muted-foreground">
                            {t("prompt.noRecentAssets")}
                          </div>
                        ) : (
                          <div className="max-h-64 overflow-y-auto">
                            {libraryAssets.map((asset) => (
                              <DropdownMenuItem
                                key={asset.id}
                                className="cursor-pointer gap-2.5 rounded-md px-2 py-2 text-[13px] font-normal focus:bg-muted/50"
                                onSelect={(event) => {
                                  event.preventDefault();
                                  addAssetAttachment({
                                    id: asset.id,
                                    name: asset.name,
                                    dataUrl: asset.dataUrl,
                                  });
                                }}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={asset.dataUrl}
                                  alt=""
                                  className="size-8 shrink-0 rounded-md object-cover bg-muted/40"
                                />
                                <span className="min-w-0 flex-1 truncate">
                                  {asset.name}
                                </span>
                              </DropdownMenuItem>
                            ))}
                            {libraryAssets.length === 0
                              ? recentPhotos.map((photo) => (
                                  <DropdownMenuItem
                                    key={photo.id}
                                    className="cursor-pointer gap-2.5 rounded-md px-2 py-2 text-[13px] font-normal focus:bg-muted/50"
                                    onSelect={(event) => {
                                      event.preventDefault();
                                      addAssetAttachment({
                                        id: photo.id,
                                        name: t("prompt.recentPhoto"),
                                        dataUrl: photo.placeSrc || photo.src,
                                      });
                                    }}
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={photo.src}
                                      alt=""
                                      className="size-8 shrink-0 rounded-md object-cover bg-muted/40"
                                    />
                                    <span className="min-w-0 flex-1 truncate">
                                      {t("prompt.recentPhoto")}
                                    </span>
                                  </DropdownMenuItem>
                                ))
                              : null}
                          </div>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          disabled={filesFull}
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                          onSelect={(event) => {
                            event.preventDefault();
                            openAttachPicker();
                          }}
                        >
                          <Paperclip className="size-4 shrink-0" />
                          {t("prompt.addFiles")}
                        </DropdownMenuItem>
                      </>
                    ) : null}
                  </>
                ) : (
                  <>
                    {/* Desktop: side flyout submenus */}
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] focus:bg-muted/50 data-[state=open]:bg-muted/50">
                        <ScrollText className={menuIconClass} />
                        <span className="flex-1 text-left">
                          {t("prompt.skills")}
                        </span>
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent
                        sideOffset={8}
                        collisionPadding={12}
                        className="w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl p-1.5"
                      >
                        {skillGroups.map((group) => {
                          const groupActive = group.skills.some(
                            (s) => s.id === skillId,
                          );
                          if (group.skills.length === 1) {
                            const skill = group.skills[0]!;
                            const active = skillId === skill.id;
                            return (
                              <DropdownMenuItem
                                key={group.id}
                                className={cn(
                                  "cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50",
                                  active && "bg-muted/50",
                                )}
                                onSelect={() => {
                                  const next =
                                    skillId === skill.id ? null : skill.id;
                                  pickSkill(next);
                                  trackEvent("prompt_skill_selected", {
                                    skillId: next,
                                  });
                                }}
                              >
                                <span className="min-w-0 flex-1">
                                  <span className="block text-foreground">
                                    {t(`prompt.skillItems.${skill.id}.label`)}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                                    {t(`prompt.skillItems.${skill.id}.hint`)}
                                  </span>
                                </span>
                                {active ? (
                                  <Check className="size-4 shrink-0 text-foreground" />
                                ) : null}
                              </DropdownMenuItem>
                            );
                          }
                          return (
                            <DropdownMenuSub key={group.id}>
                              <DropdownMenuSubTrigger
                                className={cn(
                                  "cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50 data-[state=open]:bg-muted/50",
                                  groupActive && "bg-muted/40",
                                )}
                              >
                                <span className="flex-1 text-left">
                                  {t(`prompt.skillGroups.${group.id}`)}
                                </span>
                              </DropdownMenuSubTrigger>
                              <DropdownMenuSubContent
                                sideOffset={8}
                                collisionPadding={12}
                                className="w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl p-1.5"
                              >
                                {group.skills.map((skill) => {
                                  const active = skillId === skill.id;
                                  return (
                                    <DropdownMenuItem
                                      key={skill.id}
                                      className={cn(
                                        "cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50",
                                        active && "bg-muted/50",
                                      )}
                                      onSelect={() => {
                                        const next =
                                          skillId === skill.id
                                            ? null
                                            : skill.id;
                                        pickSkill(next);
                                        trackEvent("prompt_skill_selected", {
                                          skillId: next,
                                        });
                                      }}
                                    >
                                      <span className="min-w-0 flex-1">
                                        <span className="block text-foreground">
                                          {t(
                                            `prompt.skillItems.${skill.id}.label`,
                                          )}
                                        </span>
                                        <span className="mt-0.5 block text-[11px] text-muted-foreground">
                                          {t(
                                            `prompt.skillItems.${skill.id}.hint`,
                                          )}
                                        </span>
                                      </span>
                                      {active ? (
                                        <Check className="size-4 shrink-0 text-foreground" />
                                      ) : null}
                                    </DropdownMenuItem>
                                  );
                                })}
                              </DropdownMenuSubContent>
                            </DropdownMenuSub>
                          );
                        })}
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>

                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] focus:bg-muted/50 data-[state=open]:bg-muted/50">
                        <Wrench className={menuIconClass} />
                        <span className="flex-1 text-left">
                          {t("prompt.tools")}
                        </span>
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent
                        sideOffset={8}
                        collisionPadding={12}
                        className="w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl p-1.5"
                      >
                        <DropdownMenuItem
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                          onSelect={() => {
                            closePlusMenu();
                            setLinkDialogOpen(true);
                          }}
                        >
                          <LinkIcon className={menuIconClass} />
                          <span className="min-w-0 flex-1 text-left">
                            <span className="block text-foreground">
                              {t("prompt.fromLink")}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">
                              {t("prompt.fromLinkHint")}
                            </span>
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                          onSelect={() => {
                            closePlusMenu();
                            setSeamlessDialogOpen(true);
                          }}
                        >
                          <Images className={menuIconClass} />
                          <span className="min-w-0 flex-1 text-left">
                            <span className="block text-foreground">
                              {t("prompt.seamlessSplit")}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">
                              {t("prompt.seamlessSplitHint")}
                            </span>
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                          onSelect={() => {
                            closePlusMenu();
                            create.openFigmaImport();
                          }}
                        >
                          <FigmaMark className="h-5 w-[14px] shrink-0" />
                          <span className="min-w-0 flex-1 text-left">
                            <span className="block text-foreground">
                              {t("prompt.importFigma")}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">
                              {t("prompt.importFigmaHint")}
                            </span>
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                          onSelect={() => {
                            closePlusMenu();
                            create.openJsonImport();
                          }}
                        >
                          <Upload className={menuIconClass} />
                          <span className="min-w-0 flex-1 text-left">
                            <span className="block text-foreground">
                              {t("prompt.importJson")}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-muted-foreground">
                              {t("prompt.importJsonHint")}
                            </span>
                          </span>
                        </DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>

                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] focus:bg-muted/50 data-[state=open]:bg-muted/50">
                        <PlugsIcon className={menuIconClass} />
                        <span className="flex-1 text-left">
                          {t("prompt.connectors")}
                        </span>
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent
                        sideOffset={8}
                        collisionPadding={12}
                        className="w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl p-2"
                      >
                        {CONNECTORS.map((item) => {
                          const state = connectorById.get(item.id);
                          const connected = state?.status === "connected";
                          const needsReconnect =
                            state?.status === "error" ||
                            state?.status === "expired";
                          return (
                            <div
                              key={item.id}
                              className="flex items-center gap-2.5 rounded-md px-2 py-2"
                            >
                              <BrandIcon brand={item.brand} />
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-[13px] font-medium text-foreground">
                                  {item.label}
                                </div>
                                {connected && state?.displayName ? (
                                  <div className="truncate text-[11px] text-muted-foreground">
                                    {state.displayName}
                                  </div>
                                ) : needsReconnect ? (
                                  <div className="text-[11px] text-destructive">
                                    {t(
                                      `prompt.connectorStatus.${state.status}`,
                                    )}
                                  </div>
                                ) : null}
                              </div>
                              {connected ? (
                                <button
                                  type="button"
                                  disabled={connectorBusy === item.id}
                                  className="h-7 shrink-0 rounded-md bg-muted/40 px-2.5 text-[12px] font-medium text-foreground hover:bg-muted/60 disabled:opacity-50"
                                  onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    void disconnectProvider(item.id);
                                  }}
                                >
                                  {connectorBusy === item.id ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : (
                                    t("prompt.disconnect")
                                  )}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="h-7 shrink-0 rounded-md bg-muted/40 px-2.5 text-[12px] font-medium text-foreground hover:bg-muted/60"
                                  onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    connectProvider(item.id);
                                  }}
                                >
                                  {needsReconnect
                                    ? t("prompt.reconnect")
                                    : t("prompt.connect")}
                                </button>
                              )}
                            </div>
                          );
                        })}
                        <DropdownMenuItem
                          asChild
                          className="mt-1 rounded-md px-2.5 py-2 text-[13px]"
                        >
                          <Link href="/studio/connectors">
                            {t("prompt.manageConnectors")}
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>

                    <DropdownMenuSub
                      onOpenChange={(open) => setAssetsOpen(open)}
                    >
                      <DropdownMenuSubTrigger className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] focus:bg-muted/50 data-[state=open]:bg-muted/50">
                        <Shapes className={menuIconClass} />
                        <span className="flex-1 text-left">
                          {t("prompt.addAssets")}
                        </span>
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent
                        sideOffset={8}
                        collisionPadding={12}
                        className="w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl p-1.5"
                      >
                        <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-normal text-muted-foreground">
                          {t("prompt.recentAssets")}
                        </DropdownMenuLabel>
                        {assetsLoading ? (
                          <div className="flex items-center justify-center gap-2 px-2.5 py-6 text-[12px] text-muted-foreground">
                            <Loader2 className="size-3.5 animate-spin" />
                            {tc("loading")}
                          </div>
                        ) : libraryAssets.length === 0 &&
                          recentPhotos.length === 0 ? (
                          <div className="px-2.5 py-4 text-[12px] leading-snug text-muted-foreground">
                            {t("prompt.noRecentAssets")}
                          </div>
                        ) : (
                          <div className="max-h-64 overflow-y-auto">
                            {libraryAssets.map((asset) => (
                              <DropdownMenuItem
                                key={asset.id}
                                className="cursor-pointer gap-2.5 rounded-md px-2 py-2 text-[13px] font-normal focus:bg-muted/50"
                                onSelect={(event) => {
                                  event.preventDefault();
                                  addAssetAttachment({
                                    id: asset.id,
                                    name: asset.name,
                                    dataUrl: asset.dataUrl,
                                  });
                                }}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={asset.dataUrl}
                                  alt=""
                                  className="size-8 shrink-0 rounded-md object-cover bg-muted/40"
                                />
                                <span className="min-w-0 flex-1 truncate">
                                  {asset.name}
                                </span>
                              </DropdownMenuItem>
                            ))}
                            {libraryAssets.length === 0
                              ? recentPhotos.map((photo) => (
                                  <DropdownMenuItem
                                    key={photo.id}
                                    className="cursor-pointer gap-2.5 rounded-md px-2 py-2 text-[13px] font-normal focus:bg-muted/50"
                                    onSelect={(event) => {
                                      event.preventDefault();
                                      addAssetAttachment({
                                        id: photo.id,
                                        name: t("prompt.recentPhoto"),
                                        dataUrl: photo.placeSrc || photo.src,
                                      });
                                    }}
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={photo.src}
                                      alt=""
                                      className="size-8 shrink-0 rounded-md object-cover bg-muted/40"
                                    />
                                    <span className="min-w-0 flex-1 truncate">
                                      {t("prompt.recentPhoto")}
                                    </span>
                                  </DropdownMenuItem>
                                ))
                              : null}
                          </div>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          disabled={filesFull}
                          className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                          onSelect={(event) => {
                            event.preventDefault();
                            openAttachPicker();
                          }}
                        >
                          <Paperclip className="size-4 shrink-0" />
                          {t("prompt.addFiles")}
                        </DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {models.length > 0 ? (
              <span className="inline-flex items-center">
              <DropdownMenu
                open={modelMenuOpen}
                onOpenChange={(open) => {
                  setModelMenuOpen(open);
                  if (!open) {
                    setModelQuery("");
                    setModelFilter("all");
                  }
                }}
              >
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    disabled={disabled || busy}
                    title={selected?.displayName ?? t("prompt.model")}
                    className={cn(
                      controlH,
                      "inline-flex max-w-[9.5rem] items-center gap-2 rounded-md px-2.5 text-[13px] font-normal text-foreground transition-colors hover:bg-muted/60 data-[state=open]:bg-muted/60 disabled:opacity-60 sm:max-w-[220px]",
                    )}
                  >
                    {selected ? (
                      <AiModelIcon modelId={selected.modelId} />
                    ) : null}
                    <span className="truncate">
                      {selected?.displayName ?? t("prompt.model")}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  sideOffset={10}
                  collisionPadding={12}
                  className="w-[min(24rem,calc(100vw-1.5rem))] rounded-2xl p-1.5"
                  onCloseAutoFocus={(event) => event.preventDefault()}
                >
                  <div
                    className="space-y-2 px-1.5 pb-1.5 pt-1"
                    onPointerDown={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        ref={modelSearchRef}
                        value={modelQuery}
                        onChange={(event) => setModelQuery(event.target.value)}
                        placeholder={t("prompt.searchModels")}
                        className={cn(
                          controlH,
                          "w-full rounded-md bg-muted/40 pr-3 pl-10 text-[13px] outline-none placeholder:text-muted-foreground focus:bg-muted/60",
                        )}
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {availableFilters.map((item) => {
                        const active = modelFilter === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setModelFilter(item.id)}
                            className={cn(
                              "inline-flex h-7 items-center rounded-md px-2 text-[12px] font-medium transition-colors",
                              active
                                ? "bg-foreground text-background"
                                : "bg-muted/40 text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                            )}
                          >
                            {item.id !== "all" ? (
                              <span className="mr-1.5 inline-flex">
                                <BrandIcon
                                  brand={item.id}
                                  className="size-3.5"
                                />
                              </span>
                            ) : null}
                            {item.id === "all" ? tc("all") : item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <DropdownMenuSeparator className="my-1.5 bg-border/50" />

                  <div className="max-h-80 overflow-y-auto overscroll-contain">
                    {filteredModels.length === 0 ? (
                      <p className="px-3 py-6 text-center text-[12px] text-muted-foreground">
                        {t("prompt.noModelsMatch")}
                      </p>
                    ) : (
                      filteredModels.map((model) => (
                        <Tooltip key={model.modelId}>
                          <TooltipTrigger asChild>
                            <DropdownMenuItem
                              className={cn(
                                "flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2.5 text-[13px] font-normal focus:bg-muted/50",
                                model.modelId === selected?.modelId && "bg-muted/50",
                              )}
                              onSelect={() => pickModel(model.modelId)}
                            >
                              <AiModelIcon modelId={model.modelId} />
                              <span className="min-w-0 flex-1 truncate">
                                {model.displayName}
                              </span>
                            </DropdownMenuItem>
                          </TooltipTrigger>
                          <TooltipContent
                            side="right"
                            sideOffset={8}
                            className="max-w-72 text-left"
                          >
                            {modelVoice(model)}
                          </TooltipContent>
                        </Tooltip>
                      ))
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
              </span>
            ) : null}

          </div>

          <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-0.5">
            <VoiceInput
              className="min-w-0 flex-1"
              align="end"
              status={disabled || busy ? "idle" : dictate.status}
              level={dictate.level}
              startedAt={dictate.startedAt}
              onStart={disabled || busy ? undefined : () => void dictate.start()}
              onStop={dictate.stop}
              onCancel={dictate.cancel}
              labels={{
                dictate: tVoice("dictate"),
                stop: tVoice("dictateStop"),
                transcribing: tVoice("transcribing"),
                listening: tVoice("listening"),
                cancel: tVoice("cancel"),
                dismiss: tVoice("micDismiss"),
                blockedTitle: tVoice("micBlocked"),
                blockedBody: tVoice("micBlockedHint"),
                missedTitle: tVoice("micMissed"),
                missedBody: tVoice("micMissedHint"),
                tryAgain: tVoice("tryAgain"),
              }}
            />
            <button
              type="button"
              disabled={!canSend}
              onClick={openOptions}
              aria-label={t("generate")}
              className={cn(
                controlSize,
                "inline-flex shrink-0 items-center justify-center rounded-full border-none shadow-none transition-colors",
                canSend
                  ? "bg-primary text-primary-foreground hover:bg-primary/50 hover:text-primary-foreground/50"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {busy || attaching ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <ArrowUp className="size-5 stroke-[1.5]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {historyMenuOpen && history.length > 0 ? (
        <div
          ref={historyPanelRef}
          role="listbox"
          aria-label={t("prompt.recentPrompts")}
          className={cn(
            "absolute top-[calc(100%+0.5rem)] right-0 left-0 z-50 overflow-hidden rounded-2xl",
            mobileGlassSurface,
          )}
        >
          <div className="flex items-center gap-2 border-b border-border/30 px-3.5 py-2.5 dark:border-border/40">
            <Clock3 className="size-3.5 stroke-[1.5] text-muted-foreground" />
            <p className="text-[12px] font-normal text-muted-foreground">
              {t("prompt.recentPrompts")}
            </p>
          </div>
          <div className="max-h-[min(18rem,50vh)] overflow-y-auto overscroll-contain p-1.5">
            {recentHistoryItems.length === 0 ? (
              <p className="px-3 py-6 text-center text-[12px] text-muted-foreground">
                {t("prompt.noHistoryMatch")}
              </p>
            ) : (
              recentHistoryItems.map((group) => (
                <div key={group.id} className="mb-1 last:mb-0">
                  {recentHistoryItems.length > 1 ? (
                    <p className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                      {group.label}
                    </p>
                  ) : null}
                  {group.items.map((entry) => {
                    const when = formatHistoryWhen(entry.at, locale);
                    return (
                      <button
                        key={`${entry.at}-${entry.text}`}
                        type="button"
                        role="option"
                        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors hover:bg-background/50 dark:hover:bg-white/5"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                          setValue(entry.text);
                          closeHistory();
                        }}
                      >
                        <Clock3 className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground/70" />
                        <span className="min-w-0 flex-1 truncate text-[13px] font-normal text-foreground">
                          {entry.text}
                        </span>
                        {when ? (
                          <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                            {when}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}

      <StudioPromptSuggestions
        open={suggestionsOpen}
        skillId={skillId}
        onClose={() => setSuggestionsOpen(false)}
        onPick={(topic, nextSkill) => {
          setValue(topic);
          setSkillId(nextSkill);
          onSkillChange?.(nextSkill);
          const skill = getPromptSkill(nextSkill);
          if (skill) setSlidesCount(skill.slidesCount);
          setSuggestionsOpen(false);
          trackEvent("prompt_skill_suggestion_picked", {
            skillId: nextSkill,
            length: topic.length,
          });
        }}
      />
      </div>

      {error ? (
        <p className="px-1 text-[13px] text-destructive">{error}</p>
      ) : null}

      <GenerateOptionsDialog
        open={optionsOpen}
        onOpenChange={setOptionsOpen}
        busy={busy || outlineBusy}
        topic={value}
        onTopicChange={setValue}
        language={language}
        onLanguageChange={setLanguage}
        aspectRatio={aspectRatio}
        onAspectRatioChange={setAspectRatio}
        slidesCount={slidesCount}
        onSlidesCountChange={setSlidesCount}
        handle={handle}
        onHandleChange={setHandle}
        showHandle={showHandle}
        onShowHandleChange={setShowHandle}
        models={models}
        modelId={selected?.modelId}
        modelName={selected?.displayName}
        onModelChange={pickModel}
        useBrandKit={useBrandKit}
        onUseBrandKitChange={setUseBrandKit}
        isPublic={isPublic}
        onIsPublicChange={setIsPublic}
        hint={
          skillId === "aesthetic"
            ? t("prompt.aestheticGenerateHint", {
                count: aestheticMinImages(slidesCount),
                max: Math.min(
                  MAX_ATTACHMENTS,
                  aestheticMinImages(slidesCount) * 2,
                ),
              })
            : undefined
        }
        onConfirm={confirmGenerate}
      />

      <OutlineReviewDialog
        open={outlineOpen}
        outline={outline}
        busy={busy || attaching}
        onOpenChange={setOutlineOpen}
        onConfirm={confirmOutline}
      />

      <ArticleLinkDialog
        open={linkDialogOpen}
        busy={outlineBusy || busy}
        onOpenChange={setLinkDialogOpen}
        onConfirm={(url) => {
          setLinkDialogOpen(false);
          setValue(url);
          setHandle(pickRandomHandle());
          setOptionsOpen(true);
        }}
      />

      <SeamlessSplitDialog
        open={seamlessDialogOpen}
        busy={busy}
        onOpenChange={setSeamlessDialogOpen}
        onConfirm={({
          slices,
          aspectRatio,
          slidesCount,
          layout,
          width,
          height,
        }) => {
          setSeamlessDialogOpen(false);
          void onSubmit({
            topic:
              layout === "collage"
                ? "Collage carousel"
                : "Seamless carousel",
            mode: "seamless",
            seamlessSlices: slices,
            seamlessWidth: width,
            seamlessHeight: height,
            aspectRatio,
            slidesCount,
            language,
            isPublic,
          });
        }}
      />
    </div>
  );
}

function providerLabel(provider: ConnectorProviderId) {
  if (provider === "google-drive") return "Google Drive";
  return provider;
}
