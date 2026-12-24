import { stripSkeletonFrames } from "@/lib/infinity/build-skeleton-document";
import { uniqueGenFrameId } from "@/lib/keys";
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

function frameLeft(obj: Record<string, unknown>): number {
  return typeof obj.left === "number" ? obj.left : 0;
}

function frameTop(obj: Record<string, unknown>): number {
  return typeof obj.top === "number" ? obj.top : 0;
}

function objectFrameKey(obj: Record<string, unknown>): string | null {
  if (isFrameObject(obj)) {
    return typeof obj.infinityObjectId === "string" && obj.infinityObjectId.trim()
      ? obj.infinityObjectId.trim()
      : null;
  }
  return typeof obj.infinityFrameId === "string" && obj.infinityFrameId.trim()
    ? obj.infinityFrameId.trim()
    : null;
}

export function generationIdOf(obj: Record<string, unknown>): string | null {
  return typeof obj.infinityGenerationId === "string" &&
    obj.infinityGenerationId.trim()
    ? obj.infinityGenerationId.trim()
    : null;
}

export function generationGroupId(
  item: { id?: string; groupId?: string } | null | undefined,
): string | null {
  const group = item?.groupId?.trim();
  if (group) return group;
  const id = item?.id?.trim();
  return id || null;
}

export function stampGenerationId(
  objects: Record<string, unknown>[],
  generationId: string,
): Record<string, unknown>[] {
  return objects.map((obj) => ({ ...obj, infinityGenerationId: generationId }));
}

function listFrames(objects: Record<string, unknown>[]) {
  return objects
    .filter(isFrameObject)
    .slice()
    .sort((a, b) => frameLeft(a) - frameLeft(b));
}

function collectFrameIds(
  frames: Record<string, unknown>[],
  generationId: string | null,
): Set<string> {
  const ids = new Set<string>();
  if (!generationId) return ids;
  for (const frame of frames) {
    if (generationIdOf(frame) !== generationId) continue;
    const id = objectFrameKey(frame);
    if (id) ids.add(id);
  }
  return ids;
}

/** Frames that belong to the latest generation, including untagged older boards. */
export function lastGenerationFrameIds(
  existing: InfinityDocument,
): Set<string> {
  const frames = listFrames(existing.objects);
  const last = existing.generationHistory?.[0];
  const tagged = collectFrameIds(frames, generationGroupId(last));
  if (tagged.size > 0) return tagged;

  const rightmost = frames[frames.length - 1];
  const rightId = rightmost ? generationIdOf(rightmost) : null;
  const rightGroup = collectFrameIds(frames, rightId);
  if (rightGroup.size > 0) return rightGroup;

  const count = Math.max(0, last?.frameCount ?? 0);
  const pick =
    count > 0 && frames.length >= count ? frames.slice(-count) : frames;
  const ids = new Set<string>();
  for (const frame of pick) {
    const id = objectFrameKey(frame);
    if (id) ids.add(id);
  }
  return ids;
}

/** Shared generation id of the given frames, when they belong to one carousel. */
export function groupIdForFrameIds(
  existing: InfinityDocument,
  frameIds: Iterable<string>,
): string | null {
  const wanted = new Set(
    [...frameIds].map((id) => id.trim()).filter(Boolean),
  );
  const groups = new Set<string>();
  for (const frame of listFrames(existing.objects)) {
    const id = objectFrameKey(frame);
    if (!id || !wanted.has(id)) continue;
    const group = generationIdOf(frame);
    if (group) groups.add(group);
  }
  if (groups.size === 1) return [...groups][0] ?? null;
  return null;
}

/** Carousel group that a follow-up should replace, if those slides share one id. */
export function lastGenerationGroupId(
  existing: InfinityDocument,
): string | null {
  const replaceIds = lastGenerationFrameIds(existing);
  const groups = new Set<string>();
  for (const frame of listFrames(existing.objects)) {
    const id = objectFrameKey(frame);
    if (!id || !replaceIds.has(id)) continue;
    const group = generationIdOf(frame);
    if (group) groups.add(group);
  }
  if (groups.size === 1) return [...groups][0] ?? null;
  return generationGroupId(existing.generationHistory?.[0]);
}

export function maxFrameRight(objects: Record<string, unknown>[]): number {
  let max = 0;
  for (const obj of objects) {
    if (!isFrameObject(obj)) continue;
    max = Math.max(max, frameRight(obj));
  }
  return max;
}

function objectRight(obj: Record<string, unknown>): number {
  const left = typeof obj.left === "number" ? obj.left : 0;
  const width = typeof obj.width === "number" ? obj.width : 0;
  const scaleX = typeof obj.scaleX === "number" ? obj.scaleX : 1;
  return left + width * scaleX;
}

export function maxContentRight(objects: Record<string, unknown>[]): number {
  let max = 0;
  for (const obj of objects) {
    max = Math.max(max, objectRight(obj), isFrameObject(obj) ? frameRight(obj) : 0);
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
  newId: () => string = uniqueGenFrameId,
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
  const offsetX = base.length === 0 ? 0 : maxContentRight(base) + SLIDE_GAP;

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

/**
 * Follow-up / regenerate: swap the last generated slides in place instead of
 * appending a second carousel to the right.
 */
export function replaceGeneratedFrames(
  existing: InfinityDocument,
  generated: InfinityDocument,
  newId?: () => string,
): InfinityDocument {
  const stripped = stripSkeletonFrames(existing);
  if (!generated.objects.some(isFrameObject)) {
    return replaceLooseGeneration(stripped, generated);
  }
  const replaceIds = lastGenerationFrameIds(stripped);
  if (replaceIds.size === 0) {
    return mergeGeneratedFrames(stripped, generated, newId);
  }

  const replaced = stripped.objects.filter((obj) => {
    const key = objectFrameKey(obj);
    return key != null && replaceIds.has(key);
  });
  const kept = stripped.objects.filter((obj) => {
    const key = objectFrameKey(obj);
    return !key || !replaceIds.has(key);
  });

  const origin = replaced
    .filter(isFrameObject)
    .reduce((min, obj) => Math.min(min, frameLeft(obj)), Number.POSITIVE_INFINITY);
  const offsetX = Number.isFinite(origin) ? origin : 0;

  const remapped = remapGeneratedFrameIds(generated.objects, newId);
  const shifted = remapped.map((obj) => {
    const next = { ...obj };
    if (typeof next.left === "number") next.left = next.left + offsetX;
    return next;
  });

  return {
    ...stripped,
    objects: [...kept, ...shifted],
    generationHistory: [
      ...(generated.generationHistory ?? []),
      ...(stripped.generationHistory ?? []),
    ],
  };
}

function replaceLooseGeneration(
  existing: InfinityDocument,
  generated: InfinityDocument,
): InfinityDocument {
  const groupId = generationGroupId(existing.generationHistory?.[0]);
  const previous = groupId
    ? existing.objects.filter(
        (obj) =>
          generationIdOf(obj) === groupId &&
          !isFrameObject(obj) &&
          !(typeof obj.infinityFrameId === "string" && obj.infinityFrameId.trim()),
      )
    : [];
  if (previous.length === 0) {
    return mergeGeneratedFrames(existing, generated);
  }
  const kept = existing.objects.filter((obj) => !previous.includes(obj));
  const origin = previous.reduce(
    (min, obj) => Math.min(min, typeof obj.left === "number" ? obj.left : 0),
    Number.POSITIVE_INFINITY,
  );
  const offsetX = Number.isFinite(origin) ? origin : 0;
  const shifted = generated.objects.map((obj) => {
    const next = { ...obj };
    if (typeof next.left === "number") next.left = next.left + offsetX;
    return next;
  });
  return {
    ...existing,
    objects: [...kept, ...shifted],
    generationHistory: [
      ...(generated.generationHistory ?? []),
      ...(existing.generationHistory ?? []),
    ],
  };
}

function layerRole(obj: Record<string, unknown>) {
  return typeof obj.infinityLayerRole === "string"
    ? obj.infinityLayerRole.trim()
    : "";
}

function objectIdOf(obj: Record<string, unknown>) {
  return typeof obj.infinityObjectId === "string"
    ? obj.infinityObjectId.trim()
    : "";
}

const PATCH_KEYS = [
  "text",
  "src",
  "fill",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "textAlign",
  "styles",
] as const;

/** Keep unselected objects and copy generated content onto the selected ones. */
export function patchSelectedObjects(
  existing: InfinityDocument,
  generated: InfinityDocument,
  frameIds: string[],
  objectIds: string[],
): InfinityDocument {
  const wantedFrames = frameIds.map((id) => id.trim()).filter(Boolean);
  const wantedObjects = new Set(objectIds.map((id) => id.trim()).filter(Boolean));
  if (wantedFrames.length === 0 || wantedObjects.size === 0) {
    return replaceFramesByIds(existing, generated, frameIds);
  }

  const generatedFrames = listFrames(generated.objects);
  const generatedByFrame = new Map<string, Record<string, unknown>[]>();
  wantedFrames.forEach((frameId, index) => {
    const generatedFrame = generatedFrames[Math.min(index, generatedFrames.length - 1)];
    const generatedId = generatedFrame ? objectFrameKey(generatedFrame) : null;
    generatedByFrame.set(
      frameId,
      generated.objects.filter((obj) => objectFrameKey(obj) === generatedId),
    );
  });

  const objects = existing.objects.map((obj) => {
    const id = objectIdOf(obj);
    if (!id || !wantedObjects.has(id)) return obj;
    const frameId = objectFrameKey(obj);
    const pool = frameId ? generatedByFrame.get(frameId) ?? [] : [];
    const role = layerRole(obj);
    const match =
      pool.find((item) => role && layerRole(item) === role) ??
      pool.find(
        (item) =>
          typeof item.type === "string" &&
          item.type === obj.type &&
          layerRole(item) !== "bg",
      );
    if (!match) return obj;
    const next = { ...obj };
    for (const key of PATCH_KEYS) {
      if (match[key] !== undefined) next[key] = match[key];
    }
    return next;
  });

  return {
    ...existing,
    objects,
    generationHistory: [
      ...(generated.generationHistory ?? []),
      ...(existing.generationHistory ?? []),
    ],
  };
}

/** Replace only the listed slides, keeping each one in its current place. */
export function replaceFramesByIds(
  existing: InfinityDocument,
  generated: InfinityDocument,
  frameIds: string[],
  newId?: () => string,
): InfinityDocument {
  const stripped = stripSkeletonFrames(existing);
  const replaceIds = new Set(frameIds.map((id) => id.trim()).filter(Boolean));
  if (replaceIds.size === 0) {
    return mergeGeneratedFrames(stripped, generated, newId);
  }

  const targets = listFrames(stripped.objects).filter((frame) => {
    const id = objectFrameKey(frame);
    return id != null && replaceIds.has(id);
  });
  if (targets.length === 0) {
    return mergeGeneratedFrames(stripped, generated, newId);
  }

  const kept = stripped.objects.filter((obj) => {
    const key = objectFrameKey(obj);
    return !key || !replaceIds.has(key);
  });

  const remapped = remapGeneratedFrameIds(generated.objects, newId);
  const generatedFrames = listFrames(remapped);
  const shifts = new Map<string, { dx: number; dy: number }>();
  generatedFrames.forEach((frame, index) => {
    const target = targets[Math.min(index, targets.length - 1)];
    const id = objectFrameKey(frame);
    if (!target || !id) return;
    shifts.set(id, {
      dx: frameLeft(target) - frameLeft(frame),
      dy: frameTop(target) - frameTop(frame),
    });
  });

  const shifted = remapped.map((obj) => {
    const key = objectFrameKey(obj);
    const shift = key ? shifts.get(key) : null;
    if (!shift) return { ...obj };
    const next = { ...obj };
    if (typeof next.left === "number") next.left = next.left + shift.dx;
    if (typeof next.top === "number") next.top = next.top + shift.dy;
    return next;
  });

  return {
    ...stripped,
    objects: [...kept, ...shifted],
    generationHistory: [
      ...(generated.generationHistory ?? []),
      ...(stripped.generationHistory ?? []),
    ],
  };
}
