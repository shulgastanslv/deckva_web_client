import { LocalStorageKey, publicWorkPath } from "@/lib/keys";

const KEY = LocalStorageKey.publicWorkFavorites;

function readIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(KEY);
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
    window.localStorage.setItem(KEY, JSON.stringify([...ids]));
  } catch {
    /* quota */
  }
}

export function isPublicWorkFavorite(key: string): boolean {
  return readIds().has(key);
}

export function togglePublicWorkFavorite(key: string): boolean {
  const next = readIds();
  const on = !next.has(key);
  if (on) next.add(key);
  else next.delete(key);
  writeIds(next);
  return on;
}

export function publicWorkSharePath(kind: string, id: string) {
  return publicWorkPath(`${kind}:${id}`);
}
