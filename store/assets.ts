"use client";

import { createStore, type StoreApi } from "zustand/vanilla";
import { useStore } from "zustand";
import { useShallow } from "zustand/react/shallow";

import {
  listFavoriteAssetIds,
  toggleFavoriteAsset,
} from "@/lib/studio/asset-favorites";

export type AssetsUiState = {
  favoriteIds: Set<string>;
  hydrateFavorites: () => void;
  toggleFavorite: (id: string) => void;
};

export type AssetsStore = StoreApi<AssetsUiState>;

export function createAssetsStore(): AssetsStore {
  return createStore<AssetsUiState>((set) => ({
    favoriteIds: new Set(),
    hydrateFavorites: () => set({ favoriteIds: listFavoriteAssetIds() }),
    toggleFavorite: (id) => {
      toggleFavoriteAsset(id);
      set({ favoriteIds: listFavoriteAssetIds() });
    },
  }));
}

let clientStore: AssetsStore | undefined;

export function getAssetsStore(): AssetsStore {
  if (typeof window === "undefined") return createAssetsStore();
  clientStore ??= createAssetsStore();
  return clientStore;
}

export function useAssetsStore<T>(selector: (state: AssetsUiState) => T): T {
  return useStore(getAssetsStore(), selector);
}

export function useAssetsShallow<T>(selector: (state: AssetsUiState) => T): T {
  return useStore(getAssetsStore(), useShallow(selector));
}
