import { readFile } from "node:fs/promises";

import type { GenerateCarouselResult } from "@/lib/ai/types";

const IMAGE_EXT = /\.(png|jpe?g|webp|gif)$/i;

function mimeForPath(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  return "image/png";
}

async function fileToDataUrl(path: string): Promise<string | null> {
  try {
    const buf = await readFile(path);
    if (buf.byteLength === 0) return null;
    return `data:${mimeForPath(path)};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function urlToDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength === 0) return null;
    const contentType = res.headers.get("content-type")?.split(";")[0]?.trim();
    const mime =
      contentType && contentType.startsWith("image/")
        ? contentType
        : "image/png";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

/**
 * Prefer rendered PNG paths from the AI server; fall back to slide `imageUrl`s.
 * Returns data URLs so the canvas survives without the AI out/ directory.
 */
export async function readSlideImagesAsDataUrls(
  result: GenerateCarouselResult,
): Promise<string[]> {
  const fromPaths: string[] = [];
  for (const path of result.slidePaths) {
    if (!IMAGE_EXT.test(path) && !path.includes("slide-")) continue;
    const dataUrl = await fileToDataUrl(path);
    if (dataUrl) fromPaths.push(dataUrl);
  }
  if (fromPaths.length > 0) return fromPaths;

  const fromUrls: string[] = [];
  for (const slide of result.slidesContent) {
    const url = slide.imageUrl?.trim();
    if (!url) continue;
    if (url.startsWith("data:image/")) {
      fromUrls.push(url);
      continue;
    }
    if (!/^https?:\/\//i.test(url)) continue;
    const dataUrl = await urlToDataUrl(url);
    if (dataUrl) fromUrls.push(dataUrl);
  }
  return fromUrls;
}
