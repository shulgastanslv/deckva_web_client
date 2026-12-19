/** Stash DB media-asset ids across studio → editor navigation. */

import {
  MEDIA_ASSET_MAX_BYTES,
} from "@/lib/assets/media-asset-schema";
import { SessionStorageKey } from "@/lib/keys";

const KEY = SessionStorageKey.pendingAssetIds;
export const MAX_ASSETS = 8;
export const MAX_BYTES = MEDIA_ASSET_MAX_BYTES;

type StoreRow = {
  canvasId: string;
  assetIds: string[];
};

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
  if (typeof window === "undefined") return;
  const id = canvasId.trim();
  const ids = assetIds.map((row) => row.trim()).filter(Boolean).slice(0, MAX_ASSETS);
  if (!id || ids.length === 0) return;
  try {
    const row: StoreRow = { canvasId: id, assetIds: ids };
    sessionStorage.setItem(KEY, JSON.stringify(row));
  } catch {
    /* quota */
  }
}

export function peekPendingAssetIds(canvasId: string): string[] {
  if (typeof window === "undefined") return [];
  const id = canvasId.trim();
  if (!id) return [];
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<StoreRow>;
    if (parsed.canvasId !== id || !Array.isArray(parsed.assetIds)) return [];
    return parsed.assetIds
      .filter((row): row is string => typeof row === "string" && Boolean(row.trim()))
      .map((row) => row.trim())
      .slice(0, MAX_ASSETS);
  } catch {
    return [];
  }
}

export function takePendingAssetIds(canvasId: string): string[] {
  if (typeof window === "undefined") return [];
  const id = canvasId.trim();
  if (!id) return [];
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<StoreRow>;
    if (parsed.canvasId !== id || !Array.isArray(parsed.assetIds)) return [];
    sessionStorage.removeItem(KEY);
    return parsed.assetIds
      .filter((row): row is string => typeof row === "string" && Boolean(row.trim()))
      .map((row) => row.trim())
      .slice(0, MAX_ASSETS);
  } catch {
    return [];
  }
}

export function clearPendingAssetIds(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(KEY);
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
