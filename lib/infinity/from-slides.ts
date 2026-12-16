import {
  emptyInfinityDocument,
  isInfinityDocument,
  type InfinityDocument,
} from "@/lib/infinity/types";
import { FRAME_H, FRAME_W } from "@/lib/infinity/types";

const GAP = 80;

type SlideLike = {
  canvasJSON: unknown;
  thumbnail?: string | null;
};

/**
 * Merge legacy per-slide Fabric canvases into one infinity document.
 * Each slide becomes a frame + its objects, laid out horizontally.
 */
export function infinityDocumentFromSlides(
  slides: SlideLike[],
  existing?: unknown,
): InfinityDocument {
  if (isInfinityDocument(existing) && existing.objects.length > 0) {
    return existing;
  }
  if (slides.length === 0) {
    return isInfinityDocument(existing)
      ? existing
      : emptyInfinityDocument();
  }

  // Single legacy fabric canvas → keep objects as-is in infinity wrapper.
  if (slides.length === 1) {
    const only = slides[0]!.canvasJSON;
    if (isInfinityDocument(only)) return only;
    const objects = extractObjects(only);
    return {
      format: "infinity",
      version: 1,
      objects,
      viewport: emptyInfinityDocument().viewport,
      generationHistory: [],
    };
  }

  const objects: Record<string, unknown>[] = [];
  for (let i = 0; i < slides.length; i += 1) {
    const offsetX = i * (FRAME_W + GAP);
    const raw = slides[i]!.canvasJSON;
    if (isInfinityDocument(raw)) {
      for (const obj of raw.objects) {
        objects.push(offsetObject(obj, offsetX, 0));
      }
      continue;
    }
    const frameId = `legacy_frame_${i + 1}`;
    objects.push({
      type: "Rect",
      version: "6.0.0",
      left: offsetX,
      top: 0,
      width: FRAME_W,
      height: FRAME_H,
      fill: "#ffffff",
      stroke: "#e5e5e5",
      strokeWidth: 1,
      name: "frame",
      infinityKind: "frame",
      infinityObjectId: frameId,
    });
    for (const obj of extractObjects(raw)) {
      const moved = offsetObject(obj, offsetX, 0);
      moved.infinityFrameId = frameId;
      objects.push(moved);
    }
  }

  return {
    format: "infinity",
    version: 1,
    objects,
    viewport: emptyInfinityDocument().viewport,
    generationHistory: [],
  };
}

function extractObjects(canvasJSON: unknown): Record<string, unknown>[] {
  if (!canvasJSON || typeof canvasJSON !== "object") return [];
  const objects = (canvasJSON as { objects?: unknown }).objects;
  if (!Array.isArray(objects)) return [];
  return objects.filter(
    (item): item is Record<string, unknown> =>
      Boolean(item) && typeof item === "object" && !Array.isArray(item),
  );
}

function offsetObject(
  obj: Record<string, unknown>,
  dx: number,
  dy: number,
): Record<string, unknown> {
  const next = { ...obj };
  if (typeof next.left === "number") next.left = next.left + dx;
  if (typeof next.top === "number") next.top = next.top + dy;
  return next;
}

/**
 * Paste a template document into the current board, offset to the right of
 * existing content (or at origin when the board is empty).
 */
export function mergeTemplateIntoDocument(
  target: InfinityDocument,
  template: InfinityDocument,
  gap = GAP,
): InfinityDocument {
  const existing = target.objects ?? [];
  const incoming = template.objects ?? [];
  if (incoming.length === 0) return target;

  let maxRight = 0;
  for (const obj of existing) {
    const left = typeof obj.left === "number" ? obj.left : 0;
    const width = typeof obj.width === "number" ? obj.width : 0;
    const scaleX = typeof obj.scaleX === "number" ? obj.scaleX : 1;
    maxRight = Math.max(maxRight, left + width * scaleX);
  }
  const offsetX = existing.length === 0 ? 0 : maxRight + gap;

  return {
    ...target,
    format: "infinity",
    version: 1,
    objects: [
      ...existing,
      ...incoming.map((obj) => offsetObject(obj, offsetX, 0)),
    ],
  };
}
