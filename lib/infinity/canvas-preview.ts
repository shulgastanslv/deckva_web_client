import { isInfinityDocument } from "@/lib/infinity/types";

const MAX_PREVIEWS = 4;

/** Skip huge data URLs — they freeze React Flight replies and the editor. */
const MAX_DATA_URL_PREVIEW = 8_000;

function isPreviewableImage(url: string): boolean {
  if (/^https?:\/\//i.test(url) || url.startsWith("/")) return true;
  if (url.startsWith("data:image/") && url.length <= MAX_DATA_URL_PREVIEW) {
    return true;
  }
  return false;
}

/**
 * Collect up to 4 slide preview URLs for recents hover thumbnails.
 * Prefers generationHistory.previewUrls, then per-frame image srcs.
 */
export function extractCanvasPreviewUrls(
  canvasJSON: unknown,
  max = MAX_PREVIEWS,
): string[] {
  if (!canvasJSON || typeof canvasJSON !== "object") return [];

  const doc = canvasJSON as {
    generationHistory?: Array<{ previewUrls?: unknown }>;
    objects?: unknown[];
  };

  const fromHistory: string[] = [];
  if (Array.isArray(doc.generationHistory)) {
    for (const item of doc.generationHistory) {
      if (!Array.isArray(item.previewUrls)) continue;
      for (const url of item.previewUrls) {
        if (typeof url !== "string" || !url.trim()) continue;
        if (!isPreviewableImage(url)) continue;
        fromHistory.push(url);
        if (fromHistory.length >= max) return fromHistory.slice(0, max);
      }
    }
  }
  if (fromHistory.length > 0) return fromHistory.slice(0, max);

  if (!isInfinityDocument(canvasJSON) && !Array.isArray(doc.objects)) {
    return [];
  }

  const objects = Array.isArray(doc.objects) ? doc.objects : [];
  const frames: Array<{ id: string }> = [];
  for (const raw of objects) {
    if (!raw || typeof raw !== "object") continue;
    const obj = raw as Record<string, unknown>;
    if (obj.infinityKind !== "frame" && obj.name !== "frame") continue;
    const id =
      typeof obj.infinityObjectId === "string" ? obj.infinityObjectId : "";
    frames.push({ id });
  }

  const urls: string[] = [];
  const pushSrc = (src: unknown) => {
    if (typeof src !== "string" || !src.trim()) return;
    if (!isPreviewableImage(src)) return;
    if (urls.includes(src)) return;
    urls.push(src);
  };

  if (frames.length > 0) {
    for (const frame of frames) {
      if (urls.length >= max) break;
      for (const raw of objects) {
        if (!raw || typeof raw !== "object") continue;
        const obj = raw as Record<string, unknown>;
        if (obj.type !== "image" && obj.type !== "Image") continue;
        if (frame.id && obj.infinityFrameId !== frame.id) continue;
        pushSrc(obj.src);
        if (urls.length >= max) break;
      }
    }
  }

  if (urls.length < max) {
    for (const raw of objects) {
      if (urls.length >= max) break;
      if (!raw || typeof raw !== "object") continue;
      const obj = raw as Record<string, unknown>;
      if (obj.type !== "image" && obj.type !== "Image") continue;
      pushSrc(obj.src);
    }
  }

  return urls.slice(0, max);
}
