/** Stash DB media-asset ids across studio → editor navigation. */

import {
  MEDIA_ASSET_MAX_BYTES,
} from "@/lib/assets/media-asset-schema";
import { SessionStorageKey } from "@/lib/keys";
import {
  browserSessionStorage,
  readStorage,
  writeStorage,
} from "@/lib/storage/read";
import { pendingAssetIdsSchema } from "@/schemas/storage";

const KEY = SessionStorageKey.pendingAssetIds;
export const MAX_ASSETS = 8;
export const MAX_BYTES = MEDIA_ASSET_MAX_BYTES;

function readRow() {
  return readStorage(
    browserSessionStorage(),
    KEY,
    pendingAssetIdsSchema,
    { canvasId: "", assetIds: [] },
  );
}

export function filterImageFiles(files: FileList | File[]): File[] {
  const out: File[] = [];
  for (const file of Array.from(files)) {
    if (!file.type.startsWith("image/")) continue;
    if (file.size > MAX_BYTES) continue;
    out.push(file);
    if (out.length >= MAX_ASSETS) break;
  }
  return out;
}

export function stashPendingAssetIds(
  canvasId: string,
  assetIds: string[],
): void {
  const id = canvasId.trim();
  const ids = assetIds.map((row) => row.trim()).filter(Boolean).slice(0, MAX_ASSETS);
  if (!id || ids.length === 0) return;
  writeStorage(browserSessionStorage(), KEY, { canvasId: id, assetIds: ids });
}

export function peekPendingAssetIds(canvasId: string): string[] {
  const id = canvasId.trim();
  if (!id) return [];
  const parsed = readRow();
  if (parsed.canvasId !== id) return [];
  return parsed.assetIds.slice(0, MAX_ASSETS);
}

export function takePendingAssetIds(canvasId: string): string[] {
  const ids = peekPendingAssetIds(canvasId);
  if (ids.length === 0) return [];
  try {
    browserSessionStorage()?.removeItem(KEY);
  } catch {
    /* ignore */
  }
  return ids;
}

export function clearPendingAssetIds(): void {
  try {
    browserSessionStorage()?.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("read failed"));
        return;
      }
      resolve(result);
    };
    reader.readAsDataURL(file);
  });
}
