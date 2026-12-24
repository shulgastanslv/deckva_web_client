import { stampImageFitTarget } from "@/lib/infinity/fit-image";
import { genFrameId } from "@/lib/keys";
import {
  emptyInfinityDocument,
  FRAME_H,
  FRAME_W,
  isInfinityDocument,
  type InfinityDocument,
} from "@/lib/infinity/types";

export const SLIDE_GAP = 80;

type SlideLike = {
  canvasJSON: unknown;
};

function extractObjects(canvasJSON: unknown): Record<string, unknown>[] {
  if (!canvasJSON || typeof canvasJSON !== "object") return [];
  const objects = (canvasJSON as { objects?: unknown }).objects;
  if (!Array.isArray(objects)) return [];
  return objects.filter(
    (item): item is Record<string, unknown> =>
      Boolean(item) && typeof item === "object" && !Array.isArray(item),
  ).filter((item) => item.infinityLayerRole !== "brand");
}

export function offsetObject(
  obj: Record<string, unknown>,
  dx: number,
  dy: number,
): Record<string, unknown> {
  const next = { ...obj };
  if (typeof next.left === "number") next.left = next.left + dx;
  if (typeof next.top === "number") next.top = next.top + dy;
  return next;
}

function slideSize(raw: unknown): { width: number; height: number } {
  if (!raw || typeof raw !== "object") {
    return { width: FRAME_W, height: FRAME_H };
  }
  const width = (raw as { width?: unknown }).width;
  const height = (raw as { height?: unknown }).height;
  return {
    width: typeof width === "number" && width > 0 ? width : FRAME_W,
    height: typeof height === "number" && height > 0 ? height : FRAME_H,
  };
}

function prepareSlideObject(
  obj: Record<string, unknown>,
  offsetX: number,
  frameId: string,
  size: { width: number; height: number },
): Record<string, unknown> {
  const stamped = stampImageFitTarget(obj, {
    width: size.width,
    height: size.height,
    mode: "cover",
  });
  const moved = offsetObject(stamped, offsetX, 0);
  moved.infinityFrameId = frameId;
  return moved;
}

function isFullBleedBackground(
  obj: Record<string, unknown>,
  size: { width: number; height: number },
): boolean {
  const type = typeof obj.type === "string" ? obj.type.toLowerCase() : "";
  if (type !== "rect") return false;
  const width = typeof obj.width === "number" ? obj.width : 0;
  const height = typeof obj.height === "number" ? obj.height : 0;
  const left = typeof obj.left === "number" ? obj.left : 0;
  const top = typeof obj.top === "number" ? obj.top : 0;
  return (
    left === 0 &&
    top === 0 &&
    Math.abs(width - size.width) < 1 &&
    Math.abs(height - size.height) < 1 &&
    obj.selectable === false
  );
}

/** Full-bleed slide photo → frame fill (not a separate Image layer). */
function isFullBleedImage(
  obj: Record<string, unknown>,
  size: { width: number; height: number },
): boolean {
  const type = typeof obj.type === "string" ? obj.type.toLowerCase() : "";
  if (type !== "image") return false;
  const left = typeof obj.left === "number" ? obj.left : 0;
  const top = typeof obj.top === "number" ? obj.top : 0;
  if (Math.abs(left) > 1 || Math.abs(top) > 1) return false;
  const width = typeof obj.width === "number" ? obj.width : 0;
  const height = typeof obj.height === "number" ? obj.height : 0;
  const role =
    typeof obj.infinityLayerRole === "string" ? obj.infinityLayerRole : "";
  const coversFrame =
    Math.abs(width - size.width) < 2 && Math.abs(height - size.height) < 2;
  if (role === "bg-image") return true;
  return coversFrame;
}

function imageSrc(obj: Record<string, unknown>): string | null {
  if (typeof obj.src === "string" && obj.src.trim()) return obj.src.trim();
  return null;
}

/**
 * Merge per-slide Fabric canvases (e.g. deckva_ai `fabric.json`) into one
 * infinity document. Each slide becomes a frame + its editable objects.
 */
export function infinityDocumentFromSlides(
  slides: SlideLike[],
  existing?: unknown,
  framed = true,
): InfinityDocument {
  if (isInfinityDocument(existing) && existing.objects.length > 0) {
    return existing;
  }
  if (slides.length === 0) {
    return isInfinityDocument(existing) ? existing : emptyInfinityDocument();
  }

  const objects: Record<string, unknown>[] = [];
  let offsetX = 0;
  for (let i = 0; i < slides.length; i += 1) {
    const raw = slides[i]!.canvasJSON;
    if (isInfinityDocument(raw)) {
      let span = FRAME_W;
      for (const obj of raw.objects) {
        if (obj.infinityLayerRole === "brand") continue;
        objects.push(offsetObject(obj, offsetX, 0));
        if (obj.infinityKind !== "frame") continue;
        const width = typeof obj.width === "number" ? obj.width : 0;
        const left = typeof obj.left === "number" ? obj.left : 0;
        span = Math.max(span, left + width);
      }
      offsetX += span + SLIDE_GAP;
      continue;
    }

    const size = slideSize(raw);
    const slideObjects = extractObjects(raw);
    if (!framed) {
      for (const obj of slideObjects) {
        objects.push(offsetObject(obj, offsetX, 0));
      }
      offsetX += size.width + SLIDE_GAP;
      continue;
    }
    const frameId = genFrameId(i + 1);
    const bg = slideObjects.find((obj) => isFullBleedBackground(obj, size));
    const fill =
      bg && typeof bg.fill === "string" && bg.fill.trim()
        ? bg.fill
        : "#ffffff";
    const bgImage = slideObjects.find((obj) => isFullBleedImage(obj, size));
    const bgSrc = bgImage ? imageSrc(bgImage) : null;
    const slideLabel =
      raw &&
      typeof raw === "object" &&
      typeof (raw as { slideLabel?: unknown }).slideLabel === "string"
        ? (raw as { slideLabel: string }).slideLabel.trim()
        : "";

    const frame: Record<string, unknown> = {
      type: "rect",
      version: "6.0.0",
      left: offsetX,
      top: 0,
      width: size.width,
      height: size.height,
      fill,
      stroke: "#e5e5e5",
      strokeWidth: 1,
      selectable: true,
      name: slideLabel || `Frame ${i + 1}`,
      infinityKind: "frame",
      infinityObjectId: frameId,
      infinityFrameBgColor: fill,
    };
    if (bgSrc) {
      frame.infinityFrameBgSrc = bgSrc;
    }
    objects.push(frame);

    for (const obj of slideObjects) {
      if (isFullBleedBackground(obj, size)) continue;
      if (isFullBleedImage(obj, size)) continue;
      objects.push(prepareSlideObject(obj, offsetX, frameId, size));
    }
    offsetX += size.width + SLIDE_GAP;
  }

  return {
    format: "infinity",
    version: 1,
    objects,
    viewport: emptyInfinityDocument().viewport,
    generationHistory: [],
  };
}

/** Parse deckva_ai `fabric.json` (`{ slides: FabricCanvas[] }`). */
function fabricUsesFrames(fabricDoc: object): boolean {
  const meta = (fabricDoc as { meta?: unknown }).meta;
  if (!meta || typeof meta !== "object") return true;
  const format = (meta as { format?: unknown }).format;
  return format !== "ad" && format !== "text";
}

export function infinityDocumentFromFabricExport(
  fabricDoc: unknown,
): InfinityDocument | null {
  if (!fabricDoc || typeof fabricDoc !== "object") return null;
  const slides = (fabricDoc as { slides?: unknown }).slides;
  if (!Array.isArray(slides) || slides.length === 0) return null;
  return infinityDocumentFromSlides(
    slides.map((canvasJSON) => ({ canvasJSON })),
    undefined,
    fabricUsesFrames(fabricDoc),
  );
}
