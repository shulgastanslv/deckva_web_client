"use client";

import { createStore, type StoreApi } from "zustand/vanilla";
import { useStore } from "zustand";
import { useShallow } from "zustand/react/shallow";

import { LocalStorageKey } from "@/lib/keys";
import {
  browserLocalStorage,
  readStorageFlag,
  writeStorageFlag,
} from "@/lib/storage/read";

export type UiState = {
  navOpen: boolean;
  sidebarCollapsed: boolean;
  sidebarReady: boolean;
  chatOpen: boolean;
  setNavOpen: (open: boolean) => void;
  hydrateSidebar: () => void;
  toggleSidebar: () => void;
  setChatOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
};

export type UiStore = StoreApi<UiState>;

export function createUiStore(): UiStore {
  return createStore<UiState>((set, get) => ({
    navOpen: false,
    sidebarCollapsed: false,
    sidebarReady: false,
    chatOpen: true,
    setNavOpen: (open) => set({ navOpen: open }),
    hydrateSidebar: () => {
      set({
        sidebarCollapsed: readStorageFlag(
          browserLocalStorage(),
          LocalStorageKey.studioSidebarCollapsed,
        ),
        sidebarReady: true,
      });
    },
    toggleSidebar: () => {
      const next = !get().sidebarCollapsed;
      writeStorageFlag(
        browserLocalStorage(),
        LocalStorageKey.studioSidebarCollapsed,
        next,
      );
      set({ sidebarCollapsed: next });
    },
    setChatOpen: (open) => {
      const next = typeof open === "function" ? open(get().chatOpen) : open;
      set({ chatOpen: next });
    },
  }));
}

let clientStore: UiStore | undefined;

export function getUiStore(): UiStore {
  if (typeof window === "undefined") return createUiStore();
  clientStore ??= createUiStore();
  return clientStore;
}

export function useUiStore<T>(selector: (state: UiState) => T): T {
  return useStore(getUiStore(), selector);
}

export function useUiShallow<T>(selector: (state: UiState) => T): T {
  return useStore(getUiStore(), useShallow(selector));
}
