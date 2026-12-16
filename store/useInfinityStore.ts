"use client";

import { create } from "zustand";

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

type InfinityStore = {
  projectId: string | null;
  projectTitle: string;
  isPublic: boolean;
  isDirty: boolean;
  isLoading: boolean;
  isGenerating: boolean;
  tool: InfinityTool;
  brush: InfinityBrush;
  selectionKind: InfinitySelectionKind;
  canvasBackground: string;
  viewport: InfinityViewport;
  document: InfinityDocument;
  generationHistory: GenerationHistoryItem[];
  canUndo: boolean;
  canRedo: boolean;

  setProjectMeta: (meta: {
    projectId: string | null;
    title?: string;
    isPublic?: boolean;
  }) => void;
  setTitle: (title: string) => void;
  setPublic: (isPublic: boolean) => void;
  setLoading: (loading: boolean) => void;
  setGenerating: (generating: boolean) => void;
  setTool: (tool: InfinityTool) => void;
  setBrush: (brush: Partial<InfinityBrush>) => void;
  setSelectionKind: (kind: InfinitySelectionKind) => void;
  setCanvasBackground: (color: string) => void;
  setViewport: (viewport: InfinityViewport) => void;
  setDocument: (doc: InfinityDocument, markDirty?: boolean) => void;
  setGenerationHistory: (items: GenerationHistoryItem[]) => void;
  prependGeneration: (item: GenerationHistoryItem) => void;
  setHistoryFlags: (flags: { canUndo: boolean; canRedo: boolean }) => void;
  markDirty: () => void;
  markClean: () => void;
  reset: () => void;
};

const initialViewport: InfinityViewport = {
  zoom: 0.25,
  panX: 0,
  panY: 0,
};

export const useInfinityStore = create<InfinityStore>((set) => ({
  projectId: null,
  projectTitle: "Untitled",
  isPublic: false,
  isDirty: false,
  isLoading: false,
  isGenerating: false,
  tool: "select",
  brush: { ...DEFAULT_BRUSH },
  selectionKind: "none",
  canvasBackground: "#f5f5f5",
  viewport: initialViewport,
  document: emptyInfinityDocument(),
  generationHistory: [],
  canUndo: false,
  canRedo: false,

  setProjectMeta: ({ projectId, title, isPublic }) =>
    set((state) => ({
      projectId,
      projectTitle: title ?? state.projectTitle,
      isPublic: isPublic ?? state.isPublic,
    })),

  setTitle: (projectTitle) => set({ projectTitle, isDirty: true }),
  setPublic: (isPublic) => set({ isPublic }),
  setLoading: (isLoading) => set({ isLoading }),
  setGenerating: (isGenerating) => set({ isGenerating }),
  setTool: (tool) => set({ tool }),
  setBrush: (brush) =>
    set((state) => ({ brush: { ...state.brush, ...brush } })),
  setSelectionKind: (selectionKind) => set({ selectionKind }),
  setCanvasBackground: (canvasBackground) => set({ canvasBackground }),
  setViewport: (viewport) => set({ viewport }),

  setDocument: (document, markDirty = false) =>
    set({
      document,
      generationHistory: document.generationHistory ?? [],
      viewport: document.viewport ?? initialViewport,
      isDirty: markDirty,
    }),

  setGenerationHistory: (generationHistory) =>
    set((state) => ({
      generationHistory,
      document: { ...state.document, generationHistory },
      isDirty: true,
    })),

  prependGeneration: (item) =>
    set((state) => {
      const generationHistory = [item, ...state.generationHistory];
      return {
        generationHistory,
        document: { ...state.document, generationHistory },
        isDirty: true,
      };
    }),

  setHistoryFlags: ({ canUndo, canRedo }) => set({ canUndo, canRedo }),
  markDirty: () => set({ isDirty: true }),
  markClean: () => set({ isDirty: false }),

  reset: () =>
    set({
      projectId: null,
      projectTitle: "Untitled",
      isPublic: false,
      isDirty: false,
      isLoading: false,
      isGenerating: false,
      tool: "select",
      brush: { ...DEFAULT_BRUSH },
      selectionKind: "none",
      canvasBackground: "#f5f5f5",
      viewport: initialViewport,
      document: emptyInfinityDocument(),
      generationHistory: [],
      canUndo: false,
      canRedo: false,
    }),
}));
