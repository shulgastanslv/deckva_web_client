import type { FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import type { InfinityManager } from "@/lib/infinity/manager";
import type { SelectedCanvasObject } from "@/lib/infinity/selected-object";

export type SelectionRemixPayload = {
  kind: SelectedCanvasObject["kind"];
  slideCount: number;
  styleName: string | null;
  texts: string[];
  imageUrls: string[];
  photoDataUrl: string | null;
  sourceLabel: string;
};

function objectImageSrc(obj: FabricObject): string | null {
  const src =
    (obj as { getSrc?: () => string; src?: string }).getSrc?.() ??
    (obj as { src?: string }).src;
  return typeof src === "string" && src.trim() ? src.trim() : null;
}

export function collectSelectionRemixPayload(
  manager: InfinityManager,
  selected: SelectedCanvasObject,
  styleName: string | null,
): SelectionRemixPayload {
  const objects = manager.getActiveObjects();
  const frames = manager.getObjects().filter((obj) => isInfinityFrame(obj));
  const texts: string[] = [];
  const imageUrls: string[] = [];

  for (const obj of objects) {
    const text = (obj as { text?: string }).text;
    if (typeof text === "string" && text.trim()) {
      texts.push(text.replace(/\s+/g, " ").trim().slice(0, 240));
    }
    const src = objectImageSrc(obj);
    if (src) imageUrls.push(src);
    const bg = (obj as { infinityFrameBgSrc?: string }).infinityFrameBgSrc;
    if (typeof bg === "string" && bg.trim()) imageUrls.push(bg.trim());
  }

  const uniqueImages = [...new Set(imageUrls)].slice(0, 8);
  const photoDataUrl = manager.captureSelectionDataUrl("jpeg", 0.82);

  return {
    kind: selected.kind,
    slideCount: Math.max(selected.frameCount, frames.length, 1),
    styleName,
    texts: texts.slice(0, 12),
    imageUrls: uniqueImages,
    photoDataUrl,
    sourceLabel: selected.name || selected.text || selected.kind,
  };
}

export function selectionRemixPrompt(
  payload: SelectionRemixPayload,
  userBrief: string,
): string {
  const lines = [
    "Make the same structure with the user's data. Do not copy the original wording.",
    `source=${payload.sourceLabel}`,
    `kind=${payload.kind}`,
    `slides=${payload.slideCount}`,
    payload.styleName ? `style=${payload.styleName}` : "",
    payload.texts.length ? `content=${payload.texts.join(" | ")}` : "",
    payload.imageUrls.length
      ? `images=${payload.imageUrls.slice(0, 6).join(" ")}`
      : "",
    userBrief.trim() ? `user=${userBrief.trim()}` : "",
  ].filter(Boolean);
  return lines.join("\n");
}
