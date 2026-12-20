"use client";

import { create } from "zustand";

import {
  emptyChatSession,
  flattenChatSessions,
  seedChatSessions,
  truncateChatTitle,
  type InfinityChatSession,
} from "@/lib/infinity/chat-sessions";
import { defaultCanvasBackground } from "@/lib/infinity/canvas-background";
import {
  DEFAULT_BRUSH,
  emptyInfinityDocument,
  type GenerationHistoryItem,
  type InfinityBrush,
  type InfinityDocument,
  type InfinitySelectionKind,
  type InfinityTool,
  type InfinityViewport,
} from "@/lib/infinity/types";

export type InfinitySidePanel = "none" | "layers" | "files";

export type StudioChatMode = "generate" | "skill-creator";

export type StudioChatBootstrap = {
  topic: string;
  title: string;
  slidesCount: number;
  styleName: string | null;
  language: string;
  /** Brand kit name hint for generation (optional). */
  brand?: string | null;
  /** false = no clarifying questions. */
  thinking?: boolean;
  skipQuestions?: boolean;
  /** skill-creator = chat creates a personal style, not a carousel. */
  mode?: StudioChatMode;
  /** Prefill personal style command after sessions load. */
  personalStyleId?: string | null;
  /** Prefill builtin slash (image / video / carousel). */
  builtinSlash?: string | null;
  publicWorkId?: string | null;
};

const NEW_CHAT_TITLE = "New chat";
const INFINITY_STORE_REV = "canvas-meta-v1";

type InfinityStore = {
  canvasId: string | null;
  canvasTitle: string;
  /** Server chat session currently open in the editor. */
  activeChatSessionId: string | null;
  isPublic: boolean;
  isOwner: boolean;
  ownerName: string | null;
  isDirty: boolean;
  isLoading: boolean;
  isGenerating: boolean;
  /** Canvas placeholders and chat loader while generate / publish runs. */
  busyMode: "carousel" | "image" | "video" | "publish" | "analyze" | null;
  busyFrameIds: string[];
  busyAppendCount: number;
  /**
   * When false, editor stays in fullscreen chat until first studio generate
   * finishes (Lovart-like: chat → then canvas).
   */
  canvasRevealed: boolean;
  studioChatBootstrap: StudioChatBootstrap | null;
  /** Public work that started this generation. Cleared after a successful run. */
  publicWorkSourceId: string | null;
  /** Bumped to ask the editor shell to open the chat panel. */
  chatOpenRequest: number;
  /** Prefill builtin slash (image / video) once chat is open. */
  pendingBuiltinSlash: string | null;
  remixOffer: {
    id: string;
    title: string;
    authorName: string | null;
  } | null;
  /** Active brand kit for this canvas session (`null` = none). */
  brandKitId: string | null;
  brandKitName: string | null;
  tool: InfinityTool;
  brush: InfinityBrush;
  selectionKind: InfinitySelectionKind;
  canvasBackground: string;
  viewport: InfinityViewport;
  document: InfinityDocument;
  /** Bumped on canvas edits without cloning full JSON into React state. */
  documentEpoch: number;
  generationHistory: GenerationHistoryItem[];
  chatSessions: InfinityChatSession[];
  activeChatId: string | null;
  canUndo: boolean;
  canRedo: boolean;
  sidePanel: InfinitySidePanel;
  exportOpen: boolean;
  insertEdit: import("@/lib/infinity/insert-spec").InsertEdit | null;

  setCanvasMeta: (meta: {
    canvasId: string | null;
    title?: string;
    isPublic?: boolean;
  }) => void;
  setTitle: (title: string) => void;
  setActiveChatSessionId: (sessionId: string | null) => void;
  setPublic: (isPublic: boolean) => void;
  setLoading: (loading: boolean) => void;
  setGenerating: (generating: boolean) => void;
  setCanvasBusy: (busy: {
    mode: "carousel" | "image" | "video" | "publish" | "analyze" | null;
    frameIds?: string[];
    appendCount?: number;
  }) => void;
  setCanvasRevealed: (revealed: boolean) => void;
  setStudioChatBootstrap: (bootstrap: StudioChatBootstrap | null) => void;
  clearStudioChatBootstrap: () => void;
  setPublicWorkSourceId: (publicWorkSourceId: string | null) => void;
  /** Open chat and optionally preselect image / video skill. */
  requestChatWithSlash: (slash: "image" | "video" | "carousel") => void;
  requestChatOpen: () => void;
  clearPendingBuiltinSlash: () => void;
  setBrandKit: (id: string | null, name?: string | null) => void;
  setTool: (tool: InfinityTool) => void;
  setBrush: (brush: Partial<InfinityBrush>) => void;
  setSelectionKind: (kind: InfinitySelectionKind) => void;
  setCanvasBackground: (color: string) => void;
  setViewport: (viewport: InfinityViewport) => void;
  setDocument: (doc: InfinityDocument, markDirty?: boolean) => void;
  /** Mark dirty + refresh layers/minimap without serializing the whole board into Zustand. */
  notifyCanvasMutation: () => void;
  setGenerationHistory: (items: GenerationHistoryItem[]) => void;
  prependGeneration: (item: GenerationHistoryItem) => void;
  createChat: () => void;
  selectChat: (chatId: string) => void;
  setHistoryFlags: (flags: { canUndo: boolean; canRedo: boolean }) => void;
  setSidePanel: (panel: InfinitySidePanel) => void;
  setExportOpen: (open: boolean) => void;
  setInsertEdit: (
    insertEdit: import("@/lib/infinity/insert-spec").InsertEdit | null,
  ) => void;
  clearInsertEdit: () => void;
  toggleSidePanel: (panel: Exclude<InfinitySidePanel, "none">) => void;
  markDirty: () => void;
  markClean: () => void;
  reset: () => void;
};

const initialViewport: InfinityViewport = {
  zoom: 0.25,
  panX: 0,
  panY: 0,
};

function withHistory(
  document: InfinityDocument,
  generationHistory: GenerationHistoryItem[],
): InfinityDocument {
  return { ...document, generationHistory };
}

function ensureSessions(
  sessions: InfinityChatSession[],
  activeChatId: string | null,
  history: GenerationHistoryItem[],
): { sessions: InfinityChatSession[]; activeChatId: string } {
  if (sessions.length > 0) {
    const active =
      activeChatId && sessions.some((s) => s.id === activeChatId)
        ? activeChatId
        : (sessions[0]?.id ?? seedChatSessions(history, NEW_CHAT_TITLE).activeChatId);
    return { sessions, activeChatId: active };
  }
  return seedChatSessions(history, NEW_CHAT_TITLE);
}

void INFINITY_STORE_REV;

export const useInfinityStore = create<InfinityStore>((set) => ({
  canvasId: null,
  canvasTitle: "Untitled",
  activeChatSessionId: null,
  isPublic: false,
  isOwner: true,
  ownerName: null,
  isDirty: false,
  isLoading: false,
  isGenerating: false,
  busyMode: null,
  busyFrameIds: [],
  busyAppendCount: 0,
  canvasRevealed: true,
  studioChatBootstrap: null,
  publicWorkSourceId: null,
  chatOpenRequest: 0,
  pendingBuiltinSlash: null,
  remixOffer: null,
  brandKitId: null,
  brandKitName: null,
  tool: "select",
  brush: { ...DEFAULT_BRUSH },
  selectionKind: "none",
  canvasBackground: defaultCanvasBackground(),
  viewport: initialViewport,
  document: emptyInfinityDocument(),
  documentEpoch: 0,
  generationHistory: [],
  chatSessions: [],
  activeChatId: null,
  canUndo: false,
  canRedo: false,
  sidePanel: "none",
  exportOpen: false,
  insertEdit: null,

  setCanvasMeta: ({ canvasId, title, isPublic }) =>
    set((state) => ({
      canvasId,
      canvasTitle: title ?? state.canvasTitle,
      isPublic: isPublic ?? state.isPublic,
    })),

  setTitle: (canvasTitle) => set({ canvasTitle, isDirty: true }),
  setActiveChatSessionId: (activeChatSessionId) => set({ activeChatSessionId }),
  setPublic: (isPublic) => set({ isPublic, isDirty: true }),
  setLoading: (isLoading) => set({ isLoading }),
  setGenerating: (isGenerating) =>
    set((state) =>
      isGenerating
        ? { isGenerating }
        : state.busyMode === "publish"
          ? { isGenerating: false }
          : {
              isGenerating: false,
              busyMode: null,
              busyFrameIds: [],
              busyAppendCount: 0,
            },
    ),
  setCanvasBusy: ({ mode, frameIds, appendCount }) =>
    set({
      busyMode: mode,
      busyFrameIds: frameIds ?? [],
      busyAppendCount: appendCount ?? 0,
    }),
  setCanvasRevealed: (canvasRevealed) => set({ canvasRevealed }),
  setStudioChatBootstrap: (studioChatBootstrap) => set({ studioChatBootstrap }),
  clearStudioChatBootstrap: () => set({ studioChatBootstrap: null }),
  setPublicWorkSourceId: (publicWorkSourceId) => set({ publicWorkSourceId }),
  requestChatOpen: () =>
    set((state) => ({
      chatOpenRequest: state.chatOpenRequest + 1,
    })),
  requestChatWithSlash: (slash) =>
    set((state) => ({
      chatOpenRequest: state.chatOpenRequest + 1,
      pendingBuiltinSlash: slash,
    })),
  clearPendingBuiltinSlash: () => set({ pendingBuiltinSlash: null }),
  setBrandKit: (brandKitId, brandKitName = null) =>
    set({ brandKitId, brandKitName: brandKitId ? brandKitName : null }),
  setTool: (tool) => set({ tool }),
  setBrush: (brush) =>
    set((state) => ({ brush: { ...state.brush, ...brush } })),
  setSelectionKind: (selectionKind) => set({ selectionKind }),
  setCanvasBackground: (canvasBackground) => set({ canvasBackground }),
  setViewport: (viewport) => set({ viewport }),

  setDocument: (document, markDirty = false) =>
    set((state) => {
      const docHistory = document.generationHistory ?? [];
      // Fresh load — rebuild chats from the document history.
      if (!markDirty) {
        const seeded = seedChatSessions(docHistory, NEW_CHAT_TITLE);
        return {
          document: withHistory(document, docHistory),
          documentEpoch: state.documentEpoch + 1,
          generationHistory: docHistory,
          chatSessions: seeded.sessions,
          activeChatId: seeded.activeChatId,
          viewport: document.viewport ?? state.viewport,
          isDirty: false,
        };
      }
      const ensured = ensureSessions(
        state.chatSessions,
        state.activeChatId,
        docHistory,
      );
      const generationHistory = flattenChatSessions(ensured.sessions);
      return {
        document: withHistory(document, generationHistory),
        documentEpoch: state.documentEpoch + 1,
        generationHistory,
        chatSessions: ensured.sessions,
        activeChatId: ensured.activeChatId,
        viewport: document.viewport ?? state.viewport,
        isDirty: true,
      };
    }),

  notifyCanvasMutation: () =>
    set((state) => ({
      documentEpoch: state.documentEpoch + 1,
      isDirty: true,
    })),

  setGenerationHistory: (items) =>
    set((state) => {
      const ensured = ensureSessions(state.chatSessions, state.activeChatId, items);
      const sessions =
        ensured.sessions.length === 1 && ensured.sessions[0]
          ? [
              {
                ...ensured.sessions[0],
                items: [...items],
                title:
                  truncateChatTitle(items[0]?.topic ?? "") ||
                  ensured.sessions[0].title,
                updatedAt: items[0]?.createdAt ?? ensured.sessions[0].updatedAt,
              },
            ]
          : ensured.sessions;
      const generationHistory = flattenChatSessions(sessions);
      return {
        chatSessions: sessions,
        activeChatId: ensured.activeChatId,
        generationHistory,
        document: withHistory(state.document, generationHistory),
        isDirty: true,
      };
    }),

  prependGeneration: (item) =>
    set((state) => {
      const ensured = ensureSessions(
        state.chatSessions,
        state.activeChatId,
        state.generationHistory,
      );
      const sessions = ensured.sessions.map((session) => {
        if (session.id !== ensured.activeChatId) return session;
        if (session.items.some((existing) => existing.id === item.id)) {
          return session;
        }
        const title =
          session.items.length === 0 || session.title === NEW_CHAT_TITLE
            ? truncateChatTitle(item.topic) || session.title
            : session.title;
        return {
          ...session,
          title,
          updatedAt: item.createdAt,
          items: [item, ...session.items],
        };
      });
      const generationHistory = flattenChatSessions(sessions);
      return {
        chatSessions: sessions,
        activeChatId: ensured.activeChatId,
        generationHistory,
        document: withHistory(state.document, generationHistory),
        isDirty: true,
      };
    }),

  createChat: () =>
    set((state) => {
      const ensured = ensureSessions(
        state.chatSessions,
        state.activeChatId,
        state.generationHistory,
      );
      const active = ensured.sessions.find((s) => s.id === ensured.activeChatId);
      if (active && active.items.length === 0) {
        return {
          chatSessions: ensured.sessions,
          activeChatId: ensured.activeChatId,
        };
      }
      const next = emptyChatSession(NEW_CHAT_TITLE);
      const sessions = [next, ...ensured.sessions];
      const generationHistory = flattenChatSessions(sessions);
      return {
        chatSessions: sessions,
        activeChatId: next.id,
        generationHistory,
        document: withHistory(state.document, generationHistory),
        isDirty: true,
      };
    }),

  selectChat: (chatId) =>
    set((state) => {
      if (!state.chatSessions.some((s) => s.id === chatId)) return state;
      return { activeChatId: chatId };
    }),

  setHistoryFlags: ({ canUndo, canRedo }) => set({ canUndo, canRedo }),
  setSidePanel: (sidePanel) => set({ sidePanel }),
  setExportOpen: (exportOpen) => set({ exportOpen }),
  setInsertEdit: (insertEdit) => set({ insertEdit }),
  clearInsertEdit: () => set({ insertEdit: null }),
  toggleSidePanel: (panel) =>
    set((state) => ({
      sidePanel: state.sidePanel === panel ? "none" : panel,
    })),
  markDirty: () => set({ isDirty: true }),
  markClean: () => set({ isDirty: false }),

  reset: () =>
    set({
      canvasId: null,
      canvasTitle: "Untitled",
      activeChatSessionId: null,
      isPublic: false,
      isOwner: true,
      ownerName: null,
      isDirty: false,
      isLoading: false,
      isGenerating: false,
      busyMode: null,
      busyFrameIds: [],
      busyAppendCount: 0,
      canvasRevealed: true,
      studioChatBootstrap: null,
      publicWorkSourceId: null,
      chatOpenRequest: 0,
      pendingBuiltinSlash: null,
      remixOffer: null,
      brandKitId: null,
      brandKitName: null,
      tool: "select",
      brush: { ...DEFAULT_BRUSH },
      selectionKind: "none",
      canvasBackground: defaultCanvasBackground(),
      viewport: initialViewport,
      document: emptyInfinityDocument(),
      documentEpoch: 0,
      generationHistory: [],
      chatSessions: [],
      activeChatId: null,
      canUndo: false,
      canRedo: false,
      sidePanel: "none",
      exportOpen: false,
      insertEdit: null,
    }),
}));
