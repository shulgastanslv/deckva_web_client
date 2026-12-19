import { rasterDataUrlFromSrc } from "@/lib/studio/public-work-source";

const RASTER_DATA_URL = /^data:image\/(png|jpe?g|webp|gif);base64,/i;

export type CanvasFramePreview = {
  objectId: string;
  title: string;
  preview: string;
  width: number | null;
  height: number | null;
};

function frameFillSize(obj: Record<string, unknown>) {
  const width =
    typeof obj.width === "number" && obj.width > 0 ? Math.round(obj.width) : null;
  const height =
    typeof obj.height === "number" && obj.height > 0
      ? Math.round(obj.height)
      : null;
  return { width, height };
}

function firstImageInFrame(objects: unknown[], frameId: string): string | null {
  for (const raw of objects) {
    if (!raw || typeof raw !== "object") continue;
    const obj = raw as Record<string, unknown>;
    if (obj.type !== "image" && obj.type !== "Image") continue;
    if (frameId && obj.infinityFrameId !== frameId) continue;
    if (typeof obj.src !== "string" || !obj.src.trim()) continue;
    return obj.src.trim();
  }
  return null;
}

function historyPreviewUrls(canvasJSON: unknown, frameCount: number): string[] {
  if (!canvasJSON || typeof canvasJSON !== "object") return [];
  const doc = canvasJSON as {
    generationHistory?: Array<{ previewUrls?: unknown }>;
  };
  const first = Array.isArray(doc.generationHistory)
    ? doc.generationHistory[0]
    : null;
  if (!first || !Array.isArray(first.previewUrls)) return [];
  if (first.previewUrls.length !== frameCount) return [];
  return first.previewUrls.map((url) =>
    typeof url === "string" ? url.trim() : "",
  );
}

export function listCanvasFramePreviews(
  canvasJSON: unknown,
  title: string,
): CanvasFramePreview[] {
  if (!canvasJSON || typeof canvasJSON !== "object") return [];
  const doc = canvasJSON as { objects?: unknown[] };
  const objects = Array.isArray(doc.objects) ? doc.objects : [];
  const frames: Array<{
    objectId: string;
    bgSrc: string | null;
    left: number;
    top: number;
    width: number | null;
    height: number | null;
  }> = [];

  for (const raw of objects) {
    if (!raw || typeof raw !== "object") continue;
    const obj = raw as Record<string, unknown>;
    if (obj.infinityKind !== "frame" && obj.name !== "frame") continue;
    const objectId =
      typeof obj.infinityObjectId === "string" ? obj.infinityObjectId.trim() : "";
    if (!objectId) continue;
    const size = frameFillSize(obj);
    frames.push({
      objectId,
      bgSrc:
        typeof obj.infinityFrameBgSrc === "string" && obj.infinityFrameBgSrc.trim()
          ? obj.infinityFrameBgSrc.trim()
          : null,
      left: typeof obj.left === "number" ? obj.left : 0,
      top: typeof obj.top === "number" ? obj.top : 0,
      width: size.width,
      height: size.height,
    });
  }

  frames.sort((a, b) => {
    const top = a.top - b.top;
    if (Math.abs(top) > 8) return top;
    return a.left - b.left;
  });

  const history = historyPreviewUrls(canvasJSON, frames.length);
  const workTitle = title.trim() || "slide";

  return frames.map((frame, index) => {
    const preview =
      history[index] ||
      frame.bgSrc ||
      firstImageInFrame(objects, frame.objectId) ||
      "";
    return {
      objectId: frame.objectId,
      title: `${String(index + 1).padStart(2, "0")} · ${workTitle}`.slice(0, 160),
      preview,
      width: frame.width,
      height: frame.height,
    };
  });
}

export async function rasterPreviewFromFrame(
  preview: string,
): Promise<string | null> {
  const dataUrl = await rasterDataUrlFromSrc(preview);
  if (!dataUrl || !RASTER_DATA_URL.test(dataUrl)) return null;
  if (dataUrl.length > 14_200_000) return null;
  return dataUrl;
}
