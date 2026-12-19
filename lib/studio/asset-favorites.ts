import { LocalStorageKey } from "@/lib/keys";
import {
  browserLocalStorage,
  readStorage,
  writeStorage,
} from "@/lib/storage/read";
import { stringIdListSchema } from "@/schemas/storage";

const STORAGE_KEY = LocalStorageKey.favoriteAssets;

function readIds(): Set<string> {
  const ids = readStorage(
    browserLocalStorage(),
    STORAGE_KEY,
    stringIdListSchema,
    [],
  );
  return new Set(ids);
}

function writeIds(ids: Set<string>) {
  writeStorage(browserLocalStorage(), STORAGE_KEY, [...ids]);
}

export function listFavoriteAssetIds(): Set<string> {
  return readIds();
}

export function isFavoriteAsset(id: string): boolean {
  return readIds().has(id);
}

export function setFavoriteAsset(id: string, favorite: boolean): Set<string> {
  const next = readIds();
  if (favorite) next.add(id);
  else next.delete(id);
  writeIds(next);
  return next;
}

export function toggleFavoriteAsset(id: string): boolean {
  const next = readIds();
  const on = !next.has(id);
  if (on) next.add(id);
  else next.delete(id);
  writeIds(next);
  return on;
}
