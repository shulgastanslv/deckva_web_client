import { LocalStorageKey } from "@/lib/keys";

const STORAGE_KEY = LocalStorageKey.favoriteAssets;

function readIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(
      parsed.filter((id): id is string => typeof id === "string" && id.length > 0),
    );
  } catch {
    return new Set();
  }
}

function writeIds(ids: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    // ignore
  }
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
