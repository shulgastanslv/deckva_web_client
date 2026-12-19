import type { InfinityDocument } from "@/lib/infinity/types";

const PREFIX = "deckva:carousel-publish-sig:";

export function carouselPublishSignature(doc: InfinityDocument): string {
  return doc.objects
    .map((obj) =>
      [
        obj.infinityKind ?? obj.type ?? "",
        obj.infinityObjectId ?? "",
        obj.infinityFrameId ?? "",
        Math.round(typeof obj.left === "number" ? obj.left : 0),
        Math.round(typeof obj.top === "number" ? obj.top : 0),
        Math.round(typeof obj.width === "number" ? obj.width : 0),
        Math.round(typeof obj.height === "number" ? obj.height : 0),
        Math.round((typeof obj.scaleX === "number" ? obj.scaleX : 1) * 1000),
        Math.round((typeof obj.scaleY === "number" ? obj.scaleY : 1) * 1000),
        typeof obj.text === "string" ? obj.text : "",
        typeof obj.src === "string" ? obj.src.slice(0, 96) : "",
        typeof obj.fill === "string" ? obj.fill : "",
        typeof obj.infinityFrameBgSrc === "string"
          ? obj.infinityFrameBgSrc.slice(0, 96)
          : "",
      ].join("|"),
    )
    .join("\n");
}

export function readPublishedCarouselSignature(canvasId: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(PREFIX + canvasId);
  } catch {
    return null;
  }
}

export function writePublishedCarouselSignature(
  canvasId: string,
  signature: string,
) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFIX + canvasId, signature);
  } catch {
    /* private mode */
  }
}
