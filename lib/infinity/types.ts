export type InfinityTool =
  | "select"
  | "hand"
  | "image"
  | "frame"
  | "section"
  | "rect"
  | "line"
  | "arrow"
  | "ellipse"
  | "polygon"
  | "star"
  | "pen"
  | "text";

export type InfinitySelectionKind =
  | "none"
  | "frame"
  | "text"
  | "image"
  | "video"
  | "audio"
  | "path"
  | "shape"
  | "multi";

export type InfinityBrush = {
  color: string;
  width: number;
};

export type InfinityViewport = {
  zoom: number;
  panX: number;
  panY: number;
};

export type GenerationHistoryItem = {
  id: string;
  topic: string;
  style: string;
  language: string;
  brand: string | null;
  createdAt: string;
  frameCount: number;
  previewUrls: string[];
  /** Stable carousel group. Refinements keep the first generation id. */
  groupId?: string;
};

export type InfinityDocument = {
  format: "infinity";
  version: 1;
  objects: Record<string, unknown>[];
  viewport?: InfinityViewport;
  generationHistory?: GenerationHistoryItem[];
};

export const FRAME_W = 1080;
export const FRAME_H = 1350;
export const DEFAULT_ZOOM = 0.25;
export const DEFAULT_BRUSH: InfinityBrush = {
  color: "#171717",
  width: 10,
};

export function emptyInfinityDocument(
  viewport?: Partial<InfinityViewport>,
): InfinityDocument {
  return {
    format: "infinity",
    version: 1,
    objects: [],
    viewport: {
      zoom: viewport?.zoom ?? DEFAULT_ZOOM,
      panX: viewport?.panX ?? 0,
      panY: viewport?.panY ?? 0,
    },
    generationHistory: [],
  };
}

export function isInfinityDocument(value: unknown): value is InfinityDocument {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    record.format === "infinity" &&
    record.version === 1 &&
    Array.isArray(record.objects)
  );
}

export function isShapeTool(tool: InfinityTool): boolean {
  return (
    tool === "rect" ||
    tool === "line" ||
    tool === "arrow" ||
    tool === "ellipse" ||
    tool === "polygon" ||
    tool === "star"
  );
}
