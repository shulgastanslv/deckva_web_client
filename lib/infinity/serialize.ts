import type { Canvas } from "fabric";

import { preloadDocumentFonts } from "@/lib/fonts/preload-document-fonts";
import { fitImportedImages } from "@/lib/infinity/fit-image";
import {
  applyFrameBackgrounds,
  stripFramePatternsForSave,
} from "@/lib/infinity/frame-bg";
import { hydrateFrameClipsOnCanvas } from "@/lib/infinity/frame-clip";
import { hydrateMediaObjects } from "@/lib/infinity/media-objects";
import { remeasureCanvasText } from "@/lib/infinity/remeasure-text";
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
    objects,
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

export async function loadDocumentOntoCanvas(
  canvas: Canvas,
  doc: InfinityDocument,
): Promise<void> {
  if (!canRender(canvas)) return;

  const payload = {
    version: "6.0.0",
    objects: doc.objects,
    background: "transparent",
  };

  // One paint after fit/remeasure/clips/backgrounds — avoids flicker while
  // objects appear at natural size then jump into place.
  const prevRenderOnAddRemove = canvas.renderOnAddRemove;
  canvas.renderOnAddRemove = false;

  try {
    // Fonts must be ready before Fabric measures wrap / height.
    await preloadDocumentFonts(doc);
    if (!canRender(canvas)) return;
    await canvas.loadFromJSON(payload);
    if (!canRender(canvas)) return;
    fitImportedImages(canvas);
    remeasureCanvasText(canvas);
    await applyFrameBackgrounds(canvas);
    if (!canRender(canvas)) return;
    await hydrateMediaObjects(canvas);
    if (!canRender(canvas)) return;
    hydrateFrameClipsOnCanvas(canvas);
    canvas.requestRenderAll();
  } catch (error) {
    // Fabric can throw when the 2D context was disposed mid-load (clearRect).
    if (!canRender(canvas)) return;
    throw error;
  } finally {
    canvas.renderOnAddRemove = prevRenderOnAddRemove;
  }
}

export function canvasPayloadFromDocument(doc: InfinityDocument): FabricJson {
  return {
    version: "6.0.0",
    objects: doc.objects,
    background: "transparent",
  };
}
