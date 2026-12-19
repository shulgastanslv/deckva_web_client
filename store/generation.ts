"use client";

import { createStore, type StoreApi } from "zustand/vanilla";
import { useStore } from "zustand";
import { useShallow } from "zustand/react/shallow";

type BoolUpdate = boolean | ((prev: boolean) => boolean);

function resolveBool(prev: boolean, next: BoolUpdate): boolean {
  return typeof next === "function" ? next(prev) : next;
}

export type GenerationUiState = {
  historyOpen: boolean;
  historyQuery: string;
  galleryOpen: boolean;
  stylesOpen: boolean;
  stylesQuery: string;
  saveSkillOpen: boolean;
  awaitingConsent: boolean;
  busy: boolean;
  setHistoryOpen: (open: BoolUpdate) => void;
  setHistoryQuery: (query: string) => void;
  setGalleryOpen: (open: BoolUpdate) => void;
  setStylesOpen: (open: BoolUpdate) => void;
  setStylesQuery: (query: string) => void;
  setSaveSkillOpen: (open: BoolUpdate) => void;
  setAwaitingConsent: (open: BoolUpdate) => void;
  setBusy: (busy: BoolUpdate) => void;
  resetChrome: () => void;
};

export type GenerationStore = StoreApi<GenerationUiState>;

export function createGenerationStore(): GenerationStore {
  return createStore<GenerationUiState>((set, get) => ({
    historyOpen: false,
    historyQuery: "",
    galleryOpen: false,
    stylesOpen: false,
    stylesQuery: "",
    saveSkillOpen: false,
    awaitingConsent: false,
    busy: false,
    setHistoryOpen: (open) =>
      set({ historyOpen: resolveBool(get().historyOpen, open) }),
    setHistoryQuery: (historyQuery) => set({ historyQuery }),
    setGalleryOpen: (open) =>
      set({ galleryOpen: resolveBool(get().galleryOpen, open) }),
    setStylesOpen: (open) =>
      set({ stylesOpen: resolveBool(get().stylesOpen, open) }),
    setStylesQuery: (stylesQuery) => set({ stylesQuery }),
    setSaveSkillOpen: (open) =>
      set({ saveSkillOpen: resolveBool(get().saveSkillOpen, open) }),
    setAwaitingConsent: (open) =>
      set({ awaitingConsent: resolveBool(get().awaitingConsent, open) }),
    setBusy: (busy) => set({ busy: resolveBool(get().busy, busy) }),
    resetChrome: () =>
      set({
        historyOpen: false,
        historyQuery: "",
        galleryOpen: false,
        stylesOpen: false,
        stylesQuery: "",
        saveSkillOpen: false,
        awaitingConsent: false,
        busy: false,
      }),
  }));
}

let clientStore: GenerationStore | undefined;

export function getGenerationStore(): GenerationStore {
  if (typeof window === "undefined") return createGenerationStore();
  clientStore ??= createGenerationStore();
  return clientStore;
}

export function useGenerationStore<T>(
  selector: (state: GenerationUiState) => T,
): T {
  return useStore(getGenerationStore(), selector);
}

export function useGenerationShallow<T>(
  selector: (state: GenerationUiState) => T,
): T {
  return useStore(getGenerationStore(), useShallow(selector));
}
