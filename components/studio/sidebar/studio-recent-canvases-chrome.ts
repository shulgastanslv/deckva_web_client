import type { CanvasListItem } from "@/actions/canvas";
import { studioEditorPath } from "@/lib/keys";

export const RECENT_LIMIT = 8;
export const FILTER_LIMIT = 80;
export const PREVIEW_SLOTS = 4;
export const menuIcon = "size-5 stroke-[1.5]";
export const menuShell =
  "min-w-48 rounded-2xl border-0 bg-popover p-1.5 shadow-sm dark:border dark:border-border/50";
export const menuItem =
  "cursor-pointer gap-2 rounded-md px-2.5 py-2 text-[13px] font-normal focus:bg-muted/50";

export type ListScope = "recents" | "pinned" | "all";
export type SortMode = "updated" | "manual";
export type ShowMode = "all" | "pinned" | "recents";

export function canvasEditorPath(id: string) {
  return studioEditorPath(id);
}

export function canvasEditorUrl(id: string) {
  if (typeof window === "undefined") return canvasEditorPath(id);
  return `${window.location.origin}${canvasEditorPath(id)}`;
}

export async function copyCanvasLink(id: string) {
  await navigator.clipboard.writeText(canvasEditorUrl(id));
}

export function sortCanvases(rows: CanvasListItem[], mode: SortMode) {
  if (mode === "manual") return rows;
  return [...rows].sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}
