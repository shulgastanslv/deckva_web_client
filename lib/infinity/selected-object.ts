import type { FabricObject } from "fabric";

import {
  frameIdOf,
  slideRoleKey,
  type SlideObjectMeta,
} from "@/lib/infinity/apply-across-slides";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import type { InfinityManager } from "@/lib/infinity/manager";
import type { InfinitySelectionKind } from "@/lib/infinity/types";

export type SelectedCanvasObject = {
  kind: Exclude<InfinitySelectionKind, "none">;
  id: string | null;
  role: string | null;
  name: string | null;
  text: string | null;
  frameId: string | null;
  count: number;
  frameCount: number;
  canApplyAcross: boolean;
  isPublic: boolean;
  hasBgPhoto: boolean;
};

function objectText(obj: FabricObject | null): string | null {
  if (!obj) return null;
  const raw = (obj as SlideObjectMeta).text;
  if (typeof raw !== "string") return null;
  const text = raw.replace(/\s+/g, " ").trim();
  return text ? text.slice(0, 80) : null;
}

function hasBgPhoto(obj: FabricObject | null): boolean {
  if (!obj) return false;
  const src = (obj as SlideObjectMeta & { infinityFrameBgSrc?: string })
    .infinityFrameBgSrc;
  return typeof src === "string" && Boolean(src.trim());
}

function objectId(obj: FabricObject | null): string | null {
  if (!obj) return null;
  const id = (obj as SlideObjectMeta).infinityObjectId;
  return typeof id === "string" && id.trim() ? id.trim() : null;
}

function objectName(obj: FabricObject | null): string | null {
  if (!obj) return null;
  const name = (obj as SlideObjectMeta).name;
  return typeof name === "string" && name.trim() ? name.trim() : null;
}

export function snapshotSelectedObject(
  manager: InfinityManager,
): SelectedCanvasObject | null {
  const kind = manager.getSelectionKind();
  if (kind === "none") return null;
  const objects = manager.getActiveObjects();
  const primary = manager.getActiveObject();
  return {
    kind,
    id: objectId(primary),
    role: kind === "multi" ? null : slideRoleKey(primary),
    name: objectName(primary),
    text: kind === "text" ? objectText(primary) : null,
    frameId: primary ? frameIdOf(primary) : null,
    count: Math.max(1, objects.length),
    frameCount: objects.filter((obj) => isInfinityFrame(obj)).length,
    canApplyAcross: manager.canApplyActiveAcrossSlides(),
    isPublic: false,
    hasBgPhoto: kind === "frame" ? hasBgPhoto(primary) : false,
  };
}

/** Compact hint for generate / refine prompts. */
export function selectedObjectHint(selected: SelectedCanvasObject): string {
  const parts = [`selected_object kind=${selected.kind}`];
  if (selected.role) parts.push(`role=${selected.role}`);
  if (selected.frameId) parts.push(`frame=${selected.frameId}`);
  if (selected.id) parts.push(`id=${selected.id}`);
  if (selected.count > 1) parts.push(`count=${selected.count}`);
  if (selected.text) parts.push(`text=${JSON.stringify(selected.text)}`);
  return parts.join(" ");
}

export function withSelectedObjectPrompt(
  text: string,
  selected: SelectedCanvasObject | null,
): string {
  if (!selected) return text;
  const hint = selectedObjectHint(selected);
  const body = text.trim();
  if (!body) return hint;
  if (body.includes("selected_object ")) return body;
  return `${body}\n\n${hint}`;
}
