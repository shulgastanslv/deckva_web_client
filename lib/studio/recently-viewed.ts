import { LocalStorageKey } from "@/lib/keys";
import {
  browserLocalStorage,
  readStorage,
  writeStorage,
} from "@/lib/storage/read";
import { stringIdListSchema } from "@/schemas/storage";

const STORAGE_KEY = LocalStorageKey.recentlyViewedCanvases;
const MAX_ITEMS = 40;

function readIds(): string[] {
  return readStorage(
    browserLocalStorage(),
    STORAGE_KEY,
    stringIdListSchema,
    [],
  ).slice(0, MAX_ITEMS);
}

function writeIds(ids: string[]) {
  writeStorage(browserLocalStorage(), STORAGE_KEY, ids.slice(0, MAX_ITEMS));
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
