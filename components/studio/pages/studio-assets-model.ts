import type { MediaAssetListItem } from "@/actions/assets";

export type RowStatus = "uploading" | "ready";

export type AssetRow = {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  size: number | null;
  folderId: string | null;
  isPublic: boolean;
  status: RowStatus;
  persisted: boolean;
  createdAt: number;
};

export type MediaNav = "mine" | "all" | "graphics" | "favorites";

export const ACCEPT =
  "image/png,image/jpeg,image/jpg,image/webp,image/gif,image/svg+xml";

export function fromListItem(row: MediaAssetListItem): AssetRow {
  return {
    id: row.id,
    name: row.name,
    url: row.dataUrl,
    mimeType: row.mimeType,
    size: row.bytes,
    folderId: row.folderId,
    isPublic: row.isPublic,
    status: "ready",
    persisted: true,
    createdAt: Date.parse(row.createdAt) || Date.now(),
  };
}

export function isGraphic(row: AssetRow) {
  return (
    row.mimeType.includes("svg") || row.name.toLowerCase().endsWith(".svg")
  );
}

export function monthKey(ts: number, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
  }).format(new Date(ts));
}
