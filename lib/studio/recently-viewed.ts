import { LocalStorageKey } from "@/lib/keys";

const STORAGE_KEY = LocalStorageKey.recentlyViewedCanvases;
const MAX_ITEMS = 40;

function readIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string" && id.length > 0);
  } catch {
    return [];
  }
}

function writeIds(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(0, MAX_ITEMS)));
  } catch {
    // ignore quota / private mode
  }
}

/** Record a canvas open so Library → Recently viewed can order by it. */
export function markCanvasViewed(canvasId: string) {
  const id = canvasId.trim();
  if (!id) return;
  const next = [id, ...readIds().filter((x) => x !== id)];
  writeIds(next);
}

export function listRecentlyViewedIds(): string[] {
  return readIds();
}

export function recentRankMap(): Map<string, number> {
  const ids = readIds();
  return new Map(ids.map((id, index) => [id, index]));
}
