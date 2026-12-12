"use client";

import { useEffect, useRef, useState } from "react";
import type { FabricObject } from "fabric";
import { Contrast, Image as ImageIcon, Palette, PenLine, Shrink, Square, Type } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { MaximizeIcon } from "@/components/icons/maximize";
import { XIcon } from "@/components/icons/x";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  createEditorChat,
  deleteEditorChat,
  importEditorChats,
  listEditorChats,
  updateEditorChat,
  type EditorChatRecord,
} from "@/actions/editor-chats";
import { ChatHistory, type ChatSummary } from "@/components/chat-history";
import { ChatNotice } from "@/components/chat-notice";
import { ClarifyingQuestion, type QuestionAnswer } from "@/components/clarifying-question";
import { MessageEdit } from "@/components/message-edit";
import { AttachmentChip, type AttachmentStatus } from "@/components/attachment-chip";
import { Citation, type CitationSource } from "@/components/citation";
import { PromptComposer } from "@/components/prompt-composer";
import { SelectionActions } from "@/components/selection-actions";
import { ThinkingTrace } from "@/components/thinking-trace";
import { useCanvasManager, useSlidesController } from "@/context/canvas-manager";
import { relayoutText } from "@/lib/canvas/text-fit";
import {
  parseRemovePhoto,
  placeUploadedPhotos,
  removeSlidePhotos,
} from "@/lib/canvas/empty-image-slots";
import { SUGGESTED_FONTS } from "@/lib/fonts/google-fonts";
import { compressImageFile, fileIsImage } from "@/lib/image/file-to-data-url";
import { scheduleSlideThumbnailHydration } from "@/lib/canvas/thumbnail";
import { useCanvasStore } from "@/store/useCanvasStore";
import { EditCancelled, runCarouselEdit } from "@/components/canvas/right-sidebar/run-carousel-edit";
import { requestFillImagesDialog } from "@/lib/canvas/fill-images-request";

type AttachedFile = {
  id: string;
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
  status: AttachmentStatus;
  error?: string;
  file: File;
};

type Turn = {
  id: string;
  prompt: string;
  status: "running" | "done" | "error";
  startedAt: number;
  summary?: string;
  error?: string;
  citations?: CitationSource[];
};

type Chat = EditorChatRecord;

const TEXT_TYPES = new Set(["text", "i-text", "textbox", "itext"]);

const NEXT_ITEMS = [
  { id: "rewrite", icon: PenLine, tone: "bg-muted text-foreground", label: "suggestRewrite", prompt: "suggestRewritePrompt" },
  { id: "colors", icon: Palette, tone: "bg-orange-100 text-orange-700 dark:bg-orange-400/15 dark:text-orange-200", label: "suggestColors", prompt: "suggestColorsPrompt" },
  { id: "shorter", icon: Shrink, tone: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200", label: "suggestShorter", prompt: "suggestShorterPrompt" },
  { id: "fonts", icon: Type, tone: "bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-200", label: "suggestFonts", prompt: "suggestFontsPrompt" },
  { id: "contrast", icon: Contrast, tone: "bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-200", label: "suggestContrast", prompt: "suggestContrastPrompt" },
  { id: "photos", icon: ImageIcon, tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-200", label: "suggestPhotos", prompt: "suggestPhotosPrompt" },
  { id: "background", icon: Square, tone: "bg-stone-200 text-stone-800 dark:bg-stone-400/15 dark:text-stone-100", label: "suggestBackground", prompt: "suggestBackgroundPrompt" },
] as const;

const DECK_ITEMS = [
  { id: "colors", icon: Palette, tone: "bg-orange-100 text-orange-700 dark:bg-orange-400/15 dark:text-orange-200", label: "suggestColors", prompt: "suggestColorsDeck" },
  { id: "fonts", icon: Type, tone: "bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-200", label: "suggestFonts", prompt: "suggestFontsPrompt" },
  { id: "contrast", icon: Contrast, tone: "bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-200", label: "suggestContrast", prompt: "suggestContrastDeck" },
  { id: "rewrite", icon: PenLine, tone: "bg-muted text-foreground", label: "suggestRewrite", prompt: "suggestRewriteDeck" },
  { id: "shorter", icon: Shrink, tone: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200", label: "suggestShorter", prompt: "suggestShorterDeck" },
  { id: "photos", icon: ImageIcon, tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-200", label: "suggestPhotos", prompt: "suggestPhotosDeck" },
  { id: "background", icon: Square, tone: "bg-stone-200 text-stone-800 dark:bg-stone-400/15 dark:text-stone-100", label: "suggestBackground", prompt: "suggestBackgroundPrompt" },
] as const;

type ClarifyKind = "scope" | "font" | "background";

function designQuestionKind(text: string): "font" | "background" | null {
  const raw = text.toLowerCase();
  const asksFont = /(font|шрифт|шрыфт)/.test(raw);
  const asksBackground = /(background|backdrop|фон|фоне)/.test(raw);
  const namedFont = SUGGESTED_FONTS.some((name) => raw.includes(name.toLowerCase()));
  const namedBackground = /(#[0-9a-f]{3,8}|dark|light|warm|cool|т[её]мн|светл|т[её]пл|холод)/.test(raw);
  if (asksFont && !namedFont) return "font";
  if (asksBackground && !namedBackground) return "background";
  return null;
}

function storageKey(projectId: string | null) {
  return `editor_ai_chats:${projectId || "local"}`;
}

function chatFingerprint(chat: Chat) {
  return JSON.stringify({ title: chat.title, pinned: chat.pinned, turns: chat.turns });
}

function readChats(projectId: string | null): Chat[] {
  try {
    const raw = sessionStorage.getItem(storageKey(projectId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const chats: Chat[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const row = item as Chat;
      if (typeof row.id !== "string" || !Array.isArray(row.turns)) continue;
      chats.push({ ...row, pinned: Boolean(row.pinned), title: row.title || "" });
    }
    return chats;
  } catch {
    return [];
  }
}

function objectText(obj: FabricObject | null): string {
  if (!obj) return "";
  const text = (obj as FabricObject & { text?: unknown }).text;
  return typeof text === "string" ? text : "";
}

function isTextObject(obj: FabricObject | null): boolean {
  return Boolean(obj && TEXT_TYPES.has((obj.type || "").toLowerCase()));
}

function ScopeMark({ selected }: { selected: boolean }) {
  const t = useTranslations("editor.ai");
  return (
    <span className="inline-flex h-10 min-w-0 items-center gap-2 rounded-md bg-muted/40 px-3 text-[13px] font-normal text-foreground">
      <span className={`size-2 shrink-0 rounded-full ${selected ? "bg-primary" : "bg-muted-foreground/35"}`} />
      <span className="truncate">{selected ? t("thisObject") : t("whole")}</span>
    </span>
  );
}

export function EditorAiPanel({ scope }: { scope: "selection" | "deck" }) {
  const t = useTranslations("editor.ai");
  const locale = useLocale();
  const manager = useCanvasManager();
  const slidesController = useSlidesController();
  const projectId = useCanvasStore((s) => s.currentProjectId);
  const selected = useCanvasStore((s) => s.selectedObject);
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [view, setView] = useState<"thread" | "history">("thread");
  const [chatsLoading, setChatsLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [attached, setAttached] = useState<AttachedFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [suggestionsHidden, setSuggestionsHidden] = useState(false);
  const [clarify, setClarify] = useState<{ kind: ClarifyKind; prompt: string; answer?: QuestionAnswer } | null>(null);
  const cancelRef = useRef(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const skipWrite = useRef(true);
  const savedChats = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    setSuggestionsHidden(false);
  }, [scope]);

  const active = chats.find((chat) => chat.id === activeId) ?? null;
  const textValue = objectText(selected);
  const showSelection = scope === "selection" && isTextObject(selected);

  useEffect(() => {
    let cancelled = false;
    skipWrite.current = true;
    setView("thread");
    setChatsLoading(true);
    if (!projectId) {
      const stored = readChats(null);
      savedChats.current = new Map(stored.map((chat) => [chat.id, chatFingerprint(chat)]));
      setChats(stored);
      setActiveId(stored[0]?.id ?? null);
      setChatsLoading(false);
      return;
    }
    void (async () => {
      const listed = await listEditorChats(projectId);
      if (cancelled) return;
      if (listed.success && listed.chats.length > 0) {
        savedChats.current = new Map(listed.chats.map((chat) => [chat.id, chatFingerprint(chat)]));
        setChats(listed.chats);
        setActiveId(listed.chats[0]?.id ?? null);
        setChatsLoading(false);
        return;
      }
      const local = readChats(projectId);
      if (local.length > 0) {
        const imported = await importEditorChats({ projectId, chats: local });
        if (cancelled) return;
        if (imported.success) {
          try {
            sessionStorage.removeItem(storageKey(projectId));
          } catch {
            /* ignore */
          }
          savedChats.current = new Map(imported.chats.map((chat) => [chat.id, chatFingerprint(chat)]));
          setChats(imported.chats);
          setActiveId(imported.chats[0]?.id ?? null);
          setChatsLoading(false);
          return;
        }
      }
      savedChats.current = new Map();
      setChats([]);
      setActiveId(null);
      setChatsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  useEffect(() => {
    if (skipWrite.current) {
      skipWrite.current = false;
      return;
    }
    if (!projectId) {
      try {
        sessionStorage.setItem(storageKey(null), JSON.stringify(chats));
      } catch {
        /* session storage can be unavailable */
      }
      return;
    }
    const timer = window.setTimeout(() => {
      const present = new Set(chats.map((chat) => chat.id));
      for (const id of savedChats.current.keys()) {
        if (present.has(id) || id.startsWith("local:")) continue;
        savedChats.current.delete(id);
        void deleteEditorChat(id);
      }
      for (const chat of chats) {
        if (chat.id.startsWith("local:")) continue;
        const fingerprint = chatFingerprint(chat);
        if (savedChats.current.get(chat.id) === fingerprint) continue;
        savedChats.current.set(chat.id, fingerprint);
        void updateEditorChat({
          id: chat.id,
          title: chat.title,
          pinned: chat.pinned,
          turns: chat.turns,
        });
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [chats, projectId]);

  const clarifyKey = clarify ? `${clarify.kind}:${clarify.answer ? "done" : "ask"}` : "none";

  useEffect(() => {
    const node = threadRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [active?.turns.length, busy, view, clarifyKey]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  const patchChat = (id: string, update: (chat: Chat) => Chat) => {
    setChats((current) => current.map((chat) => (chat.id === id ? update(chat) : chat)));
  };

  const finishTurn = (chatId: string, turnId: string, summary: string) => {
    if (cancelRef.current) return;
    patchChat(chatId, (chat) => ({
      ...chat,
      title: chat.turns.length <= 1 ? summary.slice(0, 80) : chat.title,
      updatedAt: Date.now(),
      turns: chat.turns.map((turn) =>
        turn.id === turnId ? { ...turn, status: "done", summary } : turn,
      ),
    }));
  };

  const applySlides = async (next: NonNullable<ReturnType<typeof removeSlidePhotos>>) => {
    useCanvasStore.getState().setSlides(next.map((slide) => ({ ...slide, thumbnail: null })));
    await slidesController?.loadCurrent();
    useCanvasStore.getState().setDirty(true);
    scheduleSlideThumbnailHydration(next.map((slide) => slide.id));
  };

  const cancelRequest = () => {
    cancelRef.current = true;
    setBusy(false);
    setChats((current) =>
      current.map((chat) => ({
        ...chat,
        turns: chat.turns.filter((turn) => turn.status !== "running"),
      })),
    );
  };

  const run = async (prompt: string, runScope: "selection" | "deck", chatId: string, turnId: string) => {
    if (!manager || !slidesController) return;
    cancelRef.current = false;
    setBusy(true);
    try {
      const removal = parseRemovePhoto(prompt);
      if (removal) {
        slidesController.saveCurrent({ thumbnail: false });
        const state = useCanvasStore.getState();
        const currentIndex = Math.max(
          0,
          state.slides.findIndex((slide) => slide.id === state.currentSlideId),
        );
        const slideIndex = removal.slideIndex < 0 ? currentIndex : removal.slideIndex;
        const stripped = removeSlidePhotos(state.slides, slideIndex);
        if (stripped) {
          if (cancelRef.current) return;
          await applySlides(stripped);
          finishTurn(chatId, turnId, t("photoRemoved"));
          return;
        }
      }
      const { summary } = await runCarouselEdit({
        instruction: prompt,
        locale,
        manager,
        slidesController,
        scope: runScope,
        doneLabel: t("done"),
        isCancelled: () => cancelRef.current,
      });
      finishTurn(chatId, turnId, summary);
    } catch (error) {
      if (error instanceof EditCancelled) {
        patchChat(chatId, (chat) => ({
          ...chat,
          turns: chat.turns.filter((turn) => turn.id !== turnId),
        }));
        return;
      }
      const message = error instanceof Error ? error.message : t("failed");
      patchChat(chatId, (chat) => ({
        ...chat,
        updatedAt: Date.now(),
        turns: chat.turns.map((turn) =>
          turn.id === turnId ? { ...turn, status: "error", error: message } : turn,
        ),
      }));
      if (runScope === "selection" && selected) {
        setClarify({ kind: "scope", prompt });
      }
    } finally {
      setBusy(false);
    }
  };

  const submit = async (
    prompt: string,
    runScope: "selection" | "deck" = scope,
    citations?: CitationSource[],
    resolved = false,
  ) => {
    const text = prompt.trim();
    if (text.length < 2 || busy || !manager || !slidesController) return;
    if (!resolved) {
      // Fresh ask replaces a previous clarify card.
      setClarify(null);
      const kind = designQuestionKind(text);
      if (kind) {
        setDraft("");
        setClarify({ kind, prompt: text });
        return;
      }
    }
    const cited = citations && citations.length > 0 ? citations : undefined;
    let chatId = active?.id ?? null;
    let created: Chat | null = null;
    if (!chatId) {
      if (!projectId) {
        created = {
          id: `local:${Date.now()}`,
          title: text.slice(0, 80),
          updatedAt: Date.now(),
          pinned: false,
          turns: [],
        };
      } else {
        const result = await createEditorChat({ projectId, title: text.slice(0, 80) });
        if (!result.success) return;
        created = result.chat;
        savedChats.current.set(created.id, chatFingerprint(created));
      }
      chatId = created.id;
      setActiveId(chatId);
    }
    const turnId = `${Date.now()}`;
    const turn: Turn = {
      id: turnId,
      prompt: text,
      status: "running",
      startedAt: Date.now(),
      citations: cited,
    };
    const nextChatId = chatId;
    setChats((current) => {
      const base = created
        ? [created, ...current.filter((chat) => chat.id !== created.id)]
        : current;
      if (!base.some((chat) => chat.id === nextChatId)) {
        return [
          {
            id: nextChatId,
            title: text.slice(0, 80),
            updatedAt: Date.now(),
            pinned: false,
            turns: [turn],
          },
          ...base,
        ];
      }
      return base.map((chat) =>
        chat.id === nextChatId
          ? { ...chat, updatedAt: Date.now(), title: chat.turns.length === 0 ? text.slice(0, 80) : chat.title, turns: [...chat.turns, turn] }
          : chat,
      );
    });
    setActiveId(chatId);
    setDraft("");
    // Keep answered/skipped clarify folded in the thread — do not unmount it.
    void run(text, cited?.length ? "deck" : runScope, chatId, turnId);
  };

  const writeSelectionText = (next: string) => {
    const obj = manager?.getActiveObject();
    if (!manager || !obj || !("text" in obj)) return;
    obj.set({ text: next });
    relayoutText(obj);
    manager.canvas.requestRenderAll();
    manager.commit();
  };

  const attachedRef = useRef(attached);
  attachedRef.current = attached;
  useEffect(() => {
    return () => {
      for (const file of attachedRef.current) {
        if (file.previewUrl) URL.revokeObjectURL(file.previewUrl);
      }
    };
  }, []);

  const placeFiles = async (batch: AttachedFile[]) => {
    const images = batch.filter((item) => fileIsImage(item.file));
    if (!slidesController || images.length === 0) {
      setAttached((current) =>
        current.map((item) =>
          batch.some((file) => file.id === item.id)
            ? { ...item, status: "error", error: t("chipFailed") }
            : item,
        ),
      );
      return;
    }
    try {
      const sources = await Promise.all(images.map((item) => compressImageFile(item.file)));
      slidesController.saveCurrent({ thumbnail: false });
      const state = useCanvasStore.getState();
      const currentIndex = Math.max(
        0,
        state.slides.findIndex((slide) => slide.id === state.currentSlideId),
      );
      const next = await placeUploadedPhotos(state.slides, sources, currentIndex);
      if (!next) throw new Error(t("chipFailed"));
      useCanvasStore.getState().setSlides(next.map((slide) => ({ ...slide, thumbnail: null })));
      await slidesController.loadCurrent();
      useCanvasStore.getState().setDirty(true);
      scheduleSlideThumbnailHydration(next.map((slide) => slide.id));
      const placed = new Set(images.map((item) => item.id));
      setAttached((current) =>
        current.map((item) => (placed.has(item.id) ? { ...item, status: "ready", error: undefined } : item)),
      );
    } catch {
      const failed = new Set(images.map((item) => item.id));
      setAttached((current) =>
        current.map((item) =>
          failed.has(item.id) ? { ...item, status: "error", error: t("chipFailed") } : item,
        ),
      );
    }
  };

  const onFiles = (files: File[]) => {
    const batch: AttachedFile[] = files.slice(0, 12).map((file, index) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${index}`,
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      previewUrl: fileIsImage(file) ? URL.createObjectURL(file) : undefined,
      status: fileIsImage(file) ? "processing" : "error",
      error: fileIsImage(file) ? undefined : t("chipFailed"),
      file,
    }));
    if (batch.length === 0) return;
    setAttached((current) => [...current, ...batch].slice(-12));
    const images = batch.filter((item) => item.status === "processing");
    if (images.length > 0) void placeFiles(images);
  };

  const removeAttached = (id: string) => {
    setAttached((current) => {
      const item = current.find((file) => file.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return current.filter((file) => file.id !== id);
    });
  };

  const retryAttached = (id: string) => {
    const item = attached.find((file) => file.id === id);
    if (!item || !fileIsImage(item.file)) return;
    setAttached((current) =>
      current.map((file) => (file.id === id ? { ...file, status: "processing", error: undefined } : file)),
    );
    void placeFiles([{ ...item, status: "processing", error: undefined }]);
  };

  const chipLabels = {
    uploading: t("chipUploading"),
    reading: t("chipReading"),
    failed: t("chipFailed"),
    retry: t("chipRetry"),
  };

  const history: ChatSummary[] = chats.map((chat) => {
    const last = chat.turns[chat.turns.length - 1];
    const untitled =
      !chat.title.trim() ||
      chat.title.trim() === t("newChat");
    return {
      id: chat.id,
      title: untitled ? undefined : chat.title,
      preview: last?.prompt?.trim() || undefined,
      updatedAt: chat.updatedAt,
      pinned: chat.pinned,
      generating:
        untitled &&
        chat.turns.some((turn) => turn.status === "running"),
    };
  });

  const runSkill = (id: string, prompt: string) => {
    if (id === "photos") {
      requestFillImagesDialog();
      return;
    }
    if (id === "fonts" || id === "background") {
      setDraft("");
      setSuggestionsHidden(false);
      setClarify({ kind: id === "fonts" ? "font" : "background", prompt });
      return;
    }
    submit(prompt);
  };

  const suggestionItems = scope === "deck" ? DECK_ITEMS : NEXT_ITEMS;
  const designClarify =
    clarify && clarify.kind !== "scope" ? clarify : null;
  const askingDesign = Boolean(designClarify && !designClarify.answer);
  const designClarifyOptions =
    designClarify?.kind === "font"
      ? SUGGESTED_FONTS.slice(0, 6).map((name) => ({ id: name, label: name }))
      : [
          { id: "light", label: t("bgLight") },
          { id: "dark", label: t("bgDark") },
          { id: "warm", label: t("bgWarm") },
          { id: "cool", label: t("bgCool") },
        ];
  const designClarifyQuestion =
    designClarify?.kind === "font" ? t("fontQuestion") : t("backgroundQuestion");
  const designClarifyDetail =
    designClarify?.kind === "font" ? t("fontDetail") : t("backgroundDetail");
  const showSuggestions =
    view === "thread" && !suggestionsHidden && !busy && !askingDesign;

  const suggestions = showSuggestions ? (
      <div className="shrink-0 px-3 pb-1 animate-[ui-fade-in_280ms_ease-out_both] motion-reduce:animate-none">
        <div className="flex items-center justify-between gap-2 px-1">
          <p className="min-w-0 truncate text-[15px] font-medium text-foreground">{scope === "deck" ? t("deckTitle") : t("nextTitle")}</p>
          <button
            type="button"
            className="h-9 shrink-0 rounded-md px-2.5 text-[13px] font-normal text-muted-foreground hover:bg-muted/40 hover:text-foreground"
            onClick={() => setSuggestionsHidden(true)}
          >
            {t("hideSkills")}
          </button>
        </div>
        <ul className="mt-1 flex flex-col">
          {suggestionItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <li
                key={item.id}
                className="animate-[ui-fade-up_420ms_cubic-bezier(0.23,1,0.32,1)_both] motion-reduce:animate-none"
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-md px-1 py-1 text-left hover:bg-muted/40"
                  onClick={() => runSkill(item.id, t(item.prompt))}
                >
                  <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${item.tone}`}>
                    <Icon className="size-4 stroke-[1.5]" />
                  </span>
                  <span className="min-w-0 truncate text-[14px] font-normal text-foreground">{t(item.label)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    ) : null;

  const openChat = (id: string) => {
    setClarify(null);
    setActiveId(id);
    setView("thread");
  };

  const startChat = async () => {
    setClarify(null);
    if (!projectId) {
      const chat: Chat = {
        id: `local:${Date.now()}`,
        title: t("newChat"),
        updatedAt: Date.now(),
        pinned: false,
        turns: [],
      };
      setChats((current) => [chat, ...current]);
      openChat(chat.id);
      return;
    }
    const created = await createEditorChat({ projectId, title: t("newChat") });
    if (!created.success) return;
    savedChats.current.set(created.chat.id, chatFingerprint(created.chat));
    setChats((current) => [created.chat, ...current.filter((chat) => chat.id !== created.chat.id)]);
    openChat(created.chat.id);
  };

  const recentChats = [...chats]
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)
    .slice(0, 8);
  const currentTitle =
    view === "history"
      ? t("historyPanel.title")
      : active?.title.trim() || (active ? t("newChat") : t("history"));

  const formatRecentWhen = (at: number) => {
    if (!at) return "";
    const date = new Date(at);
    const sameDay = date.toDateString() === new Date().toDateString();
    return new Intl.DateTimeFormat(
      locale,
      sameDay
        ? { hour: "2-digit", minute: "2-digit" }
        : { day: "numeric", month: "short" },
    ).format(date);
  };

  return (
    <div className={fullscreen ? "fixed inset-0 z-50 flex flex-col bg-background pb-[env(safe-area-inset-bottom)]" : "flex min-h-0 min-w-0 flex-1 flex-col"}>
      <div className={`flex shrink-0 items-center gap-2 ${fullscreen ? "px-4 py-3" : "px-2 py-1"}`}>
        {view === "history" ? (
          <>
            <button
              type="button"
              className="h-10 rounded-md border-none px-3 text-[13px] font-normal text-muted-foreground shadow-none hover:bg-muted/60 hover:text-foreground"
              onClick={() => setView("thread")}
            >
              {t("back")}
            </button>
            <p className="min-w-0 flex-1 truncate text-[13px] font-normal text-foreground">
              {currentTitle}
            </p>
          </>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex h-10 min-w-0 max-w-[16rem] flex-1 items-center gap-1.5 rounded-md px-2.5 text-left text-[13px] font-normal text-foreground hover:bg-muted/60 data-[state=open]:bg-muted/60"
              >
                <span className="min-w-0 truncate">{currentTitle}</span>
                <ChevronDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              sideOffset={8}
              className="w-[min(18rem,calc(100vw-1.5rem))] p-1.5"
            >
              <DropdownMenuItem onSelect={() => void startChat()}>
                {t("createChat")}
              </DropdownMenuItem>
              <DropdownMenuSeparator className="my-1.5 bg-border/50" />
              {recentChats.length === 0 ? (
                <p className="px-3 py-2.5 text-[13px] text-muted-foreground">{t("noChats")}</p>
              ) : (
                recentChats.map((chat) => {
                  const when = formatRecentWhen(chat.updatedAt);
                  return (
                    <DropdownMenuItem
                      key={chat.id}
                      className={chat.id === activeId ? "bg-muted/50" : undefined}
                      onSelect={() => openChat(chat.id)}
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-2">
                        {chat.pinned ? (
                          <span className="size-1.5 shrink-0 rounded-full bg-foreground/70" />
                        ) : null}
                        <span className="min-w-0 flex-1 truncate">
                          {chat.title || t("newChat")}
                        </span>
                        {when ? (
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {when}
                          </span>
                        ) : null}
                      </span>
                    </DropdownMenuItem>
                  );
                })
              )}
              <DropdownMenuSeparator className="my-1.5 bg-border/50" />
              <DropdownMenuItem onSelect={() => setView("history")}>
                {t("openAllChats")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <SidebarTip label={fullscreen ? t("exitFullscreen") : t("fullscreen")} side="bottom">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
              aria-pressed={fullscreen}
              onClick={() => setFullscreen((open) => !open)}
              aria-label={fullscreen ? t("exitFullscreen") : t("fullscreen")}
            >
              {fullscreen ? <XIcon /> : <MaximizeIcon />}
            </Button>
          </SidebarTip>
        </div>
      </div>

      <div className={`flex min-h-0 flex-1 flex-col overflow-hidden ${fullscreen ? "mx-auto w-full max-w-lg px-4 pb-6" : ""}`}>
      {view === "history" ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-1">
          <ChatHistory
            className="min-h-0 flex-1"
            chats={history}
            activeId={activeId ?? undefined}
            searchable
            loading={chatsLoading}
            onSelect={openChat}
            onNew={startChat}
            onRename={(id, title) => patchChat(id, (chat) => ({ ...chat, title }))}
            onDelete={(id) => {
              setChats((current) => {
                const next = current.filter((chat) => chat.id !== id);
                if (activeId === id) {
                  const fallback =
                    [...next].sort(
                      (a, b) =>
                        Number(b.pinned) - Number(a.pinned) ||
                        b.updatedAt - a.updatedAt,
                    )[0] ?? null;
                  setActiveId(fallback?.id ?? null);
                }
                return next;
              });
            }}
            onPin={(id, pinned) => patchChat(id, (chat) => ({ ...chat, pinned }))}
          />
        </div>
      ) : (
        <>
          <div className="flex min-h-0 flex-1 flex-col max-md:overflow-y-auto">
          <div
            ref={threadRef}
            className="flex min-h-0 min-w-0 flex-1 flex-col space-y-3 overflow-x-hidden overflow-y-auto px-3 py-2 [overflow-wrap:anywhere] max-md:flex-none max-md:overflow-visible max-md:[mask-image:none] max-md:[-webkit-mask-image:none] md:[mask-image:linear-gradient(to_bottom,transparent,#000_28px,#000_calc(100%_-_32px),transparent)] md:[-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_28px,#000_calc(100%_-_32px),transparent)]"
          >
            {(!active || active.turns.length === 0) && !askingDesign ? (
              <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center">
                <p className="text-[15px] font-medium tracking-tight text-foreground">
                  {t("emptyTitle")}
                </p>
                <p className="mt-2 max-w-[16rem] text-[13px] leading-relaxed text-muted-foreground">
                  {t("empty")}
                </p>
              </div>
            ) : null}
            {active && active.turns.length > 0
              ? active.turns.map((turn) => (
                <div key={turn.id} className="space-y-2">
                  <MessageEdit
                    text={turn.prompt}
                    disabled={busy}
                    onSubmit={(next) => {
                      const cited = turn.citations?.length ? turn.citations : undefined;
                      const chatId = active.id;
                      const turnId = `${Date.now()}`;
                      patchChat(chatId, (chat) => ({
                        ...chat,
                        turns: [
                          ...chat.turns.filter((item) => item.startedAt < turn.startedAt),
                          {
                            id: turnId,
                            prompt: next,
                            status: "running",
                            startedAt: Date.now(),
                            citations: cited,
                          },
                        ],
                      }));
                      setClarify(null);
                      void run(next, cited ? "deck" : scope, chatId, turnId);
                    }}
                  >
                    {turn.citations && turn.citations.length > 0 ? (
                      <span>
                        {turn.prompt}{" "}
                        {turn.citations.map((source, index) => (
                          <Citation
                            key={`${turn.id}-${index}`}
                            index={index + 1}
                            source={source}
                            label={t("citeSource")}
                          />
                        ))}
                      </span>
                    ) : undefined}
                  </MessageEdit>
                  {turn.status === "running" ? (
                    <>
                    <ThinkingTrace
                      status="running"
                      startedAt={turn.startedAt}
                      label={t("thinking")}
                      steps={[
                        { label: t("stepRead"), status: "done" },
                        { label: t("stepApply"), status: "running" },
                        { label: t("stepUpdate"), status: "pending" },
                      ]}
                    />
                    <Button type="button" variant="ghost" size="sm" onClick={cancelRequest}>
                      {t("cancel")}
                    </Button>
                    </>
                  ) : null}
                  {turn.status === "done" ? (
                    <>
                      <ThinkingTrace
                        status="done"
                        startedAt={turn.startedAt}
                        label={t("thinking")}
                        doneLabel={t("done")}
                        steps={[
                          { label: t("stepRead"), status: "done" },
                          { label: t("stepApply"), status: "done" },
                          { label: t("stepUpdate"), status: "done" },
                        ]}
                      />
                      {turn.summary ? (
                        <p className="min-w-0 whitespace-pre-wrap break-words px-1 text-[14px] leading-relaxed text-foreground [overflow-wrap:anywhere]">
                          {turn.summary}
                        </p>
                      ) : null}
                    </>
                  ) : null}
                  {turn.status === "error" ? (
                    <ChatNotice
                      kind="error"
                      title={t("failed")}
                      description={turn.error}
                      onRetry={() => submit(turn.prompt, scope)}
                      retrying={busy}
                    />
                  ) : null}
                </div>
              ))
              : null}
            {clarify?.kind === "scope" && scope === "selection" ? (
              <ClarifyingQuestion
                question={t("nothingQuestion")}
                options={[
                  { id: "object", label: t("thisObject"), description: t("thisObjectHint") },
                  { id: "deck", label: t("whole") },
                ]}
                answer={clarify.answer}
                onSkip={() => {
                  // Keep the skipped receipt folded in place; continue the edit.
                  submit(clarify.prompt, "selection", undefined, true);
                }}
                onAnswer={(answer) => {
                  setClarify({ kind: "scope", prompt: clarify.prompt, answer });
                  const nextScope = answer.ids.includes("deck") ? "deck" : "selection";
                  submit(clarify.prompt, nextScope, undefined, true);
                }}
              />
            ) : null}
          </div>

          {askingDesign && designClarify ? (
            <div className="shrink-0 px-3 pb-1">
              <ClarifyingQuestion
                autoFocus
                question={designClarifyQuestion}
                detail={designClarifyDetail}
                options={designClarifyOptions}
                onSkip={() => {
                  const prompt = designClarify.prompt;
                  setClarify(null);
                  submit(prompt, "deck", undefined, true);
                }}
                onAnswer={(answer) => {
                  const choice = answer.labels[0] ?? answer.other ?? "";
                  const prompt =
                    designClarify.kind === "font"
                      ? `${designClarify.prompt}. Use the font ${choice} on the canvas.`
                      : `${designClarify.prompt}. ${choice}`;
                  setClarify(null);
                  submit(prompt, "deck", undefined, true);
                }}
              />
            </div>
          ) : null}

          {suggestions}

          {showSelection ? (
            <div className="shrink-0 px-3 py-2">
              <SelectionActions
                value={textValue}
                onValueChange={writeSelectionText}
                placeholder={t("selectionPlaceholder")}
                actions={[
                  { id: "rewrite", label: t("rewrite"), pendingLabel: t("rewriting") },
                  { id: "shorter", label: t("shorter"), pendingLabel: t("shortening") },
                ]}
                onAction={async (request) => {
                  if (!manager || !slidesController) return;
                  const instruction =
                    request.instruction?.trim() ||
                    (request.id === "shorter"
                      ? t("shorterPrompt", { text: request.text })
                      : t("rewritePrompt", { text: request.text }));
                  const before = request.before;
                  const after = request.after;
                  await runCarouselEdit({
                    instruction,
                    locale,
                    manager,
                    slidesController,
                    scope: "selection",
                    doneLabel: t("done"),
                  });
                  const next = objectText(manager?.getActiveObject() ?? null);
                  if (next.startsWith(before) && next.endsWith(after) && next.length >= before.length + after.length) {
                    return next.slice(before.length, next.length - after.length);
                  }
                  return next;
                }}
              />
            </div>
          ) : null}
          </div>

          <div className="relative z-10 shrink-0 bg-background px-2 pt-1 pb-2">
            <PromptComposer
              value={draft}
              onValueChange={setDraft}
              status={busy ? "streaming" : "ready"}
              placeholder={t("placeholder")}
              placeholders={[
                t("placeholder"),
                t("placeholderRewrite"),
                t("placeholderColors"),
                t("placeholderShorter"),
                t("placeholderContrast"),
              ]}
              onSubmit={(text) => submit(text)}
              onStop={cancelRequest}
              onFieldFocus={() => {
                if (suggestionsHidden) setSuggestionsHidden(false);
              }}
              onFilesSelected={onFiles}
              accept="image/*"
              attachments={
                attached.length > 0
                  ? attached.map((file) => (
                      <AttachmentChip
                        key={file.id}
                        name={file.name}
                        size={file.size}
                        type={file.type}
                        previewUrl={file.previewUrl}
                        status={file.status}
                        error={file.error}
                        onRemove={() => removeAttached(file.id)}
                        onRetry={file.status === "error" ? () => retryAttached(file.id) : undefined}
                        labels={{
                          ...chipLabels,
                          remove: t("chipRemove", { name: file.name }),
                          ready: t("chipReady", { name: file.name }),
                        }}
                      />
                    ))
                  : undefined
              }
            />
          </div>
        </>
      )}
      </div>
    </div>
  );
}
