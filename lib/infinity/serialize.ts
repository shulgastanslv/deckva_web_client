import type { Canvas } from "fabric";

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
  return {
    format: "infinity",
    version: 1,
    objects: Array.isArray(json.objects) ? json.objects : [],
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

export async function loadDocumentOntoCanvas(
  canvas: Canvas,
  doc: InfinityDocument,
): Promise<void> {
  const payload = {
    version: "6.0.0",
    objects: doc.objects,
    background: "transparent",
  };
  await canvas.loadFromJSON(payload);
  canvas.requestRenderAll();
}

export function canvasPayloadFromDocument(doc: InfinityDocument): FabricJson {
  return {
    version: "6.0.0",
    objects: doc.objects,
    background: "transparent",
  };
}
