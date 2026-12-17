import { stripSkeletonFrames } from "@/lib/infinity/build-skeleton-document";
import { SLIDE_GAP } from "@/lib/infinity/from-slides";
import {
  FRAME_W,
  type InfinityDocument,
} from "@/lib/infinity/types";

function isFrameObject(obj: Record<string, unknown>): boolean {
  return obj.infinityKind === "frame" || obj.name === "frame";
}

function frameRight(obj: Record<string, unknown>): number {
  const left = typeof obj.left === "number" ? obj.left : 0;
  const width = typeof obj.width === "number" ? obj.width : FRAME_W;
  const scaleX = typeof obj.scaleX === "number" ? obj.scaleX : 1;
  return left + width * scaleX;
}

export function maxFrameRight(objects: Record<string, unknown>[]): number {
  let max = 0;
  for (const obj of objects) {
    if (!isFrameObject(obj)) continue;
    max = Math.max(max, frameRight(obj));
  }
  return max;
}

/**
 * Give appended frames unique infinityObjectId values and retarget children.
 * Duplicate gen_frame_N ids make hydrateFrameClips / layer-tree keep only the
 * last frame per id — older slides look empty after a second generate.
 */
export function remapGeneratedFrameIds(
  objects: Record<string, unknown>[],
  newId: () => string = () => `gen_frame_${crypto.randomUUID()}`,
): Record<string, unknown>[] {
  const idMap = new Map<string, string>();

  for (const obj of objects) {
    if (!isFrameObject(obj)) continue;
    const oldId =
      typeof obj.infinityObjectId === "string" && obj.infinityObjectId.trim()
        ? obj.infinityObjectId.trim()
        : null;
    if (!oldId || idMap.has(oldId)) continue;
    idMap.set(oldId, newId());
  }

  if (idMap.size === 0) return objects.map((obj) => ({ ...obj }));

  return objects.map((obj) => {
    const next = { ...obj };
    const objectId =
      typeof next.infinityObjectId === "string"
        ? next.infinityObjectId.trim()
        : "";
    if (objectId && idMap.has(objectId)) {
      next.infinityObjectId = idMap.get(objectId);
    }
    const frameId =
      typeof next.infinityFrameId === "string"
        ? next.infinityFrameId.trim()
        : "";
    if (frameId && idMap.has(frameId)) {
      next.infinityFrameId = idMap.get(frameId);
    }
    return next;
  });
}

/** Append a new generation after existing real frames (skeletons dropped). */
export function mergeGeneratedFrames(
  existing: InfinityDocument,
  generated: InfinityDocument,
  newId?: () => string,
): InfinityDocument {
  const base = stripSkeletonFrames(existing).objects;
  const offsetX = base.length === 0 ? 0 : maxFrameRight(base) + SLIDE_GAP;

  const remapped = remapGeneratedFrameIds(generated.objects, newId);
  const shifted = remapped.map((obj) => {
    const next = { ...obj };
    if (typeof next.left === "number") next.left = next.left + offsetX;
    return next;
  });

  return {
    ...existing,
    objects: [...base, ...shifted],
    generationHistory: [
      ...(generated.generationHistory ?? []),
      ...(existing.generationHistory ?? []),
    ],
  };
}
