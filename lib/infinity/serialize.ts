import type { Canvas, FabricImage, FabricObject } from "fabric";

import { preloadDocumentFonts } from "@/lib/fonts/preload-document-fonts";
import { fitImportedImages } from "@/lib/infinity/fit-image";
import {
  applyFrameBackgrounds,
  stripFramePatternsForSave,
} from "@/lib/infinity/frame-bg";
import { hydrateFrameClipsOnCanvas } from "@/lib/infinity/frame-clip";
import {
  documentHasBlobImageSrcs,
  inlineBlobImageSrcs,
  stripBlobImageSrcs,
} from "@/lib/infinity/image-src";
import { hydrateMediaObjects } from "@/lib/infinity/media-objects";
import { remeasureCanvasText } from "@/lib/infinity/remeasure-text";
import { clearViewportCull } from "@/lib/infinity/viewport-cull";
import { documentWithoutSkeletons } from "@/lib/infinity/build-skeleton-document";
import {
  emptyInfinityDocument,
  isInfinityDocument,
  type GenerationHistoryItem,
  type InfinityDocument,
  type InfinityViewport,
} from "@/lib/infinity/types";

type FabricJson = {
  version?: string;
  objects?: Record<string, unknown>[];
  [key: string]: unknown;
};

export function documentFromCanvas(
  canvas: Canvas,
  viewport: InfinityViewport,
  generationHistory: GenerationHistoryItem[] = [],
): InfinityDocument {
  const json = canvas.toJSON() as FabricJson;
  const objects = Array.isArray(json.objects) ? json.objects : [];
  // clipPath / Pattern fills are rehydrated on load — keep saves lean.
  for (const obj of objects) {
    if (obj && typeof obj === "object") {
      delete (obj as Record<string, unknown>).clipPath;
    }
  }
  stripFramePatternsForSave(objects);
  return {
    format: "infinity",
    version: 1,
    objects: inlineBlobImageSrcs(canvas, objects),
    viewport: { ...viewport },
    generationHistory: [...generationHistory],
  };
}

export function parseInfinityDocument(value: unknown): InfinityDocument {
  if (isInfinityDocument(value)) {
    return {
      ...emptyInfinityDocument(value.viewport),
      objects: value.objects,
      generationHistory: value.generationHistory ?? [],
    };
  }

  // Legacy slide deck / Fabric JSON → empty board (soft migrate).
  return emptyInfinityDocument();
}

function canRender(canvas: Canvas): boolean {
  try {
    const el = canvas.getElement?.();
    const ctx = (
      canvas as Canvas & {
        contextContainer?: CanvasRenderingContext2D | null;
      }
    ).contextContainer;
    return Boolean(el && ctx);
  } catch {
    return false;
  }
}

function isFabricImage(obj: FabricObject): obj is FabricImage {
  return obj.type === "image" || obj.type === "Image";
}

function walkCanvasObjects(
  objects: FabricObject[],
  visit: (obj: FabricObject) => void,
) {
  for (const obj of objects) {
    visit(obj);
    const nested = (obj as FabricObject & { getObjects?: () => FabricObject[] })
      .getObjects?.();
    if (nested?.length) walkCanvasObjects(nested, visit);
  }
}

async function decodeHtmlImage(el: HTMLImageElement): Promise<void> {
  try {
    if (typeof el.decode === "function") {
      await el.decode();
      return;
    }
  } catch {
    /* decode can reject for broken sources — loadFromJSON already settled. */
  }
  if (el.complete) return;
  await new Promise<void>((resolve) => {
    el.addEventListener("load", () => resolve(), { once: true });
    el.addEventListener("error", () => resolve(), { once: true });
  });
}

/** Wait until every image bitmap on the board is decoded. */
export async function waitForCanvasImages(canvas: Canvas): Promise<void> {
  const pending: Promise<void>[] = [];
  walkCanvasObjects(canvas.getObjects(), (obj) => {
    if (!isFabricImage(obj)) return;
    const el = obj.getElement();
    if (el instanceof HTMLImageElement) {
      pending.push(decodeHtmlImage(el));
    }
  });
  if (pending.length > 0) await Promise.all(pending);
}

/** Refresh coords / visibility so the next paint can draw every loaded object. */
export function prepareCanvasObjectsForPaint(canvas: Canvas): void {
  walkCanvasObjects(canvas.getObjects(), (obj) => {
    obj.set("dirty", true);
    obj.setCoords();
  });
  canvas.calcOffset();
  canvas.calcViewportBoundaries();
  clearViewportCull(canvas);
}

/** Paint immediately, including objects Fabric would skip as offscreen. */
export function paintCanvasNow(canvas: Canvas): void {
  if (!canRender(canvas)) return;
  const skipOffscreen = canvas.skipOffscreen;
  canvas.skipOffscreen = false;
  try {
    canvas.renderAll();
  } finally {
    canvas.skipOffscreen = skipOffscreen;
  }
}

/** Nested loads must not restore `renderOnAddRemove` to a stale `false`. */
const silentPaintLocks = new WeakMap<Canvas, number>();

function beginSilentPaint(canvas: Canvas) {
  const next = (silentPaintLocks.get(canvas) ?? 0) + 1;
  silentPaintLocks.set(canvas, next);
  canvas.renderOnAddRemove = false;
}

function endSilentPaint(canvas: Canvas) {
  const next = Math.max(0, (silentPaintLocks.get(canvas) ?? 1) - 1);
  silentPaintLocks.set(canvas, next);
  if (next > 0) return;
  canvas.renderOnAddRemove = true;
  if (canRender(canvas)) canvas.requestRenderAll();
}

export async function loadDocumentOntoCanvas(
  canvas: Canvas,
  doc: InfinityDocument,
): Promise<void> {
  if (!canRender(canvas)) return;

  const visible = documentWithoutSkeletons(doc);
  const payload = {
    version: "6.0.0",
    objects: documentHasBlobImageSrcs(visible.objects)
      ? stripBlobImageSrcs(visible.objects)
      : visible.objects,
    background: "transparent",
  };

  // One paint after fit/remeasure/clips/backgrounds — avoids flicker while
  // objects appear at natural size then jump into place.
  beginSilentPaint(canvas);

  try {
    // Fonts must be ready before Fabric measures wrap / height.
    await preloadDocumentFonts(doc);
    if (!canRender(canvas)) return;
    try {
      await canvas.loadFromJSON(payload);
    } catch (error) {
      if (!canRender(canvas)) return;
      if (!documentHasBlobImageSrcs(doc.objects)) throw error;
      await canvas.loadFromJSON({
        ...payload,
        objects: stripBlobImageSrcs(doc.objects),
      });
    }
    // Fabric restores the flag captured at load start; keep the silent lock.
    if ((silentPaintLocks.get(canvas) ?? 0) > 0) {
      canvas.renderOnAddRemove = false;
    }
    if (!canRender(canvas)) return;
    fitImportedImages(canvas);
    remeasureCanvasText(canvas);
    await applyFrameBackgrounds(canvas);
    if (!canRender(canvas)) return;
    await hydrateMediaObjects(canvas);
    if (!canRender(canvas)) return;
    hydrateFrameClipsOnCanvas(canvas);
    await waitForCanvasImages(canvas);
    if (!canRender(canvas)) return;
    prepareCanvasObjectsForPaint(canvas);
    paintCanvasNow(canvas);
  } catch (error) {
    // Fabric can throw when the 2D context was disposed mid-load (clearRect).
    if (!canRender(canvas)) return;
    throw error;
  } finally {
    endSilentPaint(canvas);
    if (canRender(canvas)) {
      prepareCanvasObjectsForPaint(canvas);
      paintCanvasNow(canvas);
    }
  }
}

export function canvasPayloadFromDocument(doc: InfinityDocument): FabricJson {
  return {
    version: "6.0.0",
    objects: doc.objects,
    background: "transparent",
  };
}
