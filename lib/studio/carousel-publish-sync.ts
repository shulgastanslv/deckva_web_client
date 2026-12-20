import type { InfinityDocument } from "@/lib/infinity/types";

const PREFIX = "deckva:carousel-publish-sig:";

function objectKey(obj: Record<string, unknown>) {
  return [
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
  ].join("|");
}

function belongsToSlides(
  obj: Record<string, unknown>,
  slideIds: Set<string>,
) {
  const objectId =
    typeof obj.infinityObjectId === "string" ? obj.infinityObjectId.trim() : "";
  if (objectId && slideIds.has(objectId)) return true;
  const frameId =
    typeof obj.infinityFrameId === "string" ? obj.infinityFrameId.trim() : "";
  return Boolean(frameId && slideIds.has(frameId));
}

export function carouselPublishSignature(
  doc: InfinityDocument,
  objectIds?: string[],
): string {
  const slideIds =
    objectIds && objectIds.length > 0
      ? new Set(objectIds.filter(Boolean))
      : null;
  return doc.objects
    .filter((obj) => (slideIds ? belongsToSlides(obj, slideIds) : true))
    .map((obj) => objectKey(obj))
    .join("\n");
}

function storageKey(canvasId: string, groupId?: string | null) {
  const group = groupId?.trim();
  return group ? `${PREFIX}${canvasId}:${group}` : PREFIX + canvasId;
}

export function readPublishedCarouselSignature(
  canvasId: string,
  groupId?: string | null,
): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      window.localStorage.getItem(storageKey(canvasId, groupId)) ??
      (groupId ? window.localStorage.getItem(PREFIX + canvasId) : null)
    );
  } catch {
    return null;
  }
}

export function writePublishedCarouselSignature(
  canvasId: string,
  signature: string,
  groupId?: string | null,
) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(canvasId, groupId), signature);
    if (!groupId) window.localStorage.setItem(PREFIX + canvasId, signature);
  } catch {
    /* private mode */
  }
}
