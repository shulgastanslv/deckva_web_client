import { isInfinityDocument } from "@/lib/infinity/types";

const MAX_PREVIEWS = 4;

/** Skip huge data URLs — they freeze React Flight replies and the editor. */
const MAX_DATA_URL_PREVIEW = 8_000;

function isHttpOrPath(url: string): boolean {
  return /^https?:\/\//i.test(url) || url.startsWith("/");
}

function isPreviewableImage(url: string, allowLargeData: boolean): boolean {
  if (isHttpOrPath(url)) return true;
  if (!url.startsWith("data:image/")) return false;
  if (allowLargeData) return true;
  return url.length <= MAX_DATA_URL_PREVIEW;
}

/** Safe solid-color tile when a frame has no photo. */
export function colorToSvgDataUrl(color: string): string | null {
  const c = color.trim();
  if (
    !/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(c) &&
    !/^rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+(?:\s*,\s*[\d.]+\s*)?\)$/.test(
      c,
    )
  ) {
    return null;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="216" height="270"><rect width="100%" height="100%" fill="${c}"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function frameFill(obj: Record<string, unknown>): string | null {
  const bg =
    typeof obj.infinityFrameBgColor === "string"
      ? obj.infinityFrameBgColor.trim()
      : "";
  if (bg) return bg;
  const fill = typeof obj.fill === "string" ? obj.fill.trim() : "";
  return fill || null;
}

function pushUnique(
  urls: string[],
  src: string,
  max: number,
  allowLargeData: boolean,
): void {
  if (urls.length >= max) return;
  if (!isPreviewableImage(src, allowLargeData)) return;
  if (urls.includes(src)) return;
  urls.push(src);
}

function collectFromObjects(
  objects: unknown[],
  max: number,
  allowLargeData: boolean,
): string[] {
  const frames: Array<{
    id: string;
    bgSrc: string | null;
    fill: string | null;
    left: number;
    top: number;
  }> = [];

  for (const raw of objects) {
    if (!raw || typeof raw !== "object") continue;
    const obj = raw as Record<string, unknown>;
    if (obj.infinityKind !== "frame" && obj.name !== "frame") continue;
    const id =
      typeof obj.infinityObjectId === "string" ? obj.infinityObjectId : "";
    const bgSrc =
      typeof obj.infinityFrameBgSrc === "string" && obj.infinityFrameBgSrc.trim()
        ? obj.infinityFrameBgSrc.trim()
        : null;
    frames.push({
      id,
      bgSrc,
      fill: frameFill(obj),
      left: typeof obj.left === "number" ? obj.left : 0,
      top: typeof obj.top === "number" ? obj.top : 0,
    });
  }

  frames.sort((a, b) => {
    const top = a.top - b.top;
    if (Math.abs(top) > 8) return top;
    return a.left - b.left;
  });

  const urls: string[] = [];

  const firstImageInFrame = (frameId: string): string | null => {
    for (const raw of objects) {
      if (!raw || typeof raw !== "object") continue;
      const obj = raw as Record<string, unknown>;
      if (obj.type !== "image" && obj.type !== "Image") continue;
      if (frameId && obj.infinityFrameId !== frameId) continue;
      if (typeof obj.src !== "string" || !obj.src.trim()) continue;
      if (!isPreviewableImage(obj.src, allowLargeData)) continue;
      return obj.src.trim();
    }
    return null;
  };

  if (frames.length > 0) {
    for (const frame of frames) {
      if (urls.length >= max) break;

      if (frame.bgSrc) {
        pushUnique(urls, frame.bgSrc, max, allowLargeData);
        if (urls.length >= max) break;
        if (urls.includes(frame.bgSrc)) continue;
      }

      const imageSrc = firstImageInFrame(frame.id);
      if (imageSrc) {
        pushUnique(urls, imageSrc, max, allowLargeData);
        if (urls.length >= max) break;
        if (urls.includes(imageSrc)) continue;
      }

      if (frame.fill) {
        const svg = colorToSvgDataUrl(frame.fill);
        if (svg) pushUnique(urls, svg, max, true);
      }
    }
  }

  if (urls.length < max) {
    for (const raw of objects) {
      if (urls.length >= max) break;
      if (!raw || typeof raw !== "object") continue;
      const obj = raw as Record<string, unknown>;
      if (obj.type !== "image" && obj.type !== "Image") continue;
      if (typeof obj.src !== "string" || !obj.src.trim()) continue;
      pushUnique(urls, obj.src.trim(), max, allowLargeData);
    }
  }

  return urls.slice(0, max);
}

/**
 * Collect up to 4 slide preview URLs for recents hover / library tiles.
 * Prefers generationHistory.previewUrls, then frame bg photos, then image srcs,
 * then solid frame fills as tiny SVG data URLs.
 */
export function extractCanvasPreviewUrls(
  canvasJSON: unknown,
  max = MAX_PREVIEWS,
  options?: { allowLargeData?: boolean },
): string[] {
  if (!canvasJSON || typeof canvasJSON !== "object") return [];

  const allowLargeData = options?.allowLargeData === true;
  const doc = canvasJSON as {
    generationHistory?: Array<{ previewUrls?: unknown }>;
    objects?: unknown[];
  };

  const fromHistory: string[] = [];
  if (Array.isArray(doc.generationHistory)) {
    for (const item of doc.generationHistory) {
      if (!Array.isArray(item.previewUrls) || item.previewUrls.length === 0) {
        continue;
      }
      // Keep slide order: an empty first URL must not promote slide 2 to the cover.
      for (const url of item.previewUrls) {
        if (fromHistory.length >= max) break;
        if (typeof url !== "string" || !url.trim()) {
          fromHistory.push("");
          continue;
        }
        if (!isPreviewableImage(url, allowLargeData)) {
          fromHistory.push("");
          continue;
        }
        fromHistory.push(url);
      }
      break;
    }
  }
  if (fromHistory[0]) {
    return fromHistory.filter(Boolean).slice(0, max);
  }

  if (!isInfinityDocument(canvasJSON) && !Array.isArray(doc.objects)) {
    return [];
  }

  const objects = Array.isArray(doc.objects) ? doc.objects : [];
  return collectFromObjects(objects, max, allowLargeData);
}

/** First thumbnail candidate, including large data URLs (for HTTP thumb route). */
export function extractCanvasThumbnailUrl(canvasJSON: unknown): string | null {
  const urls = extractCanvasPreviewUrls(canvasJSON, 1, { allowLargeData: true });
  return urls[0] ?? null;
}

export function parseDataUrl(dataUrl: string): {
  mimeType: string;
  bytes: Buffer;
} | null {
  const trimmed = dataUrl.trim();
  const comma = trimmed.indexOf(",");
  if (trimmed.startsWith("data:") && comma > 5) {
    const meta = trimmed.slice(5, comma);
    const payload = trimmed.slice(comma + 1);
    const parts = meta.split(";").map((part) => part.trim()).filter(Boolean);
    const mimeType = (parts[0] || "application/octet-stream").trim();
    const isBase64 = parts.some((part) => part.toLowerCase() === "base64");
    if (isBase64) {
      try {
        return {
          mimeType,
          bytes: Buffer.from(payload.replace(/\s+/g, ""), "base64"),
        };
      } catch {
        return null;
      }
    }
  }

  const svg = /^data:image\/svg\+xml(?:;charset=utf-8)?,(.+)$/i.exec(trimmed);
  if (!svg?.[1]) return null;
  return {
    mimeType: "image/svg+xml",
    bytes: Buffer.from(decodeURIComponent(svg[1]), "utf8"),
  };
}
