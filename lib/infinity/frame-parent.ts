import type { Canvas, FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { canvasObjectId } from "@/lib/keys";

type FrameMeta = FabricObject & {
  infinityObjectId?: string;
  infinityFrameId?: string;
};

export type SceneBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export function objectSceneBox(obj: FabricObject): SceneBox {
  const width = Math.max(1, (obj.width ?? 0) * (obj.scaleX ?? 1));
  const height = Math.max(1, (obj.height ?? 0) * (obj.scaleY ?? 1));
  // ActiveSelection stores child left/top relative to the group.
  // Scene coords keep frame children, clips, and hit tests aligned while several frames move together.
  let left = obj.left ?? 0;
  let top = obj.top ?? 0;
  try {
    const point = obj.getXY();
    left = point.x;
    top = point.y;
  } catch {
    /* object is not on a canvas yet */
  }
  return {
    left:
      obj.originX === "center"
        ? left - width / 2
        : obj.originX === "right"
          ? left - width
          : left,
    top:
      obj.originY === "center"
        ? top - height / 2
        : obj.originY === "bottom"
          ? top - height
          : top,
    width,
    height,
  };
}

export function objectCenter(obj: FabricObject): { x: number; y: number } {
  const box = objectSceneBox(obj);
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

export function pointInBox(
  point: { x: number; y: number },
  box: SceneBox,
): boolean {
  return (
    point.x >= box.left &&
    point.x <= box.left + box.width &&
    point.y >= box.top &&
    point.y <= box.top + box.height
  );
}

export function ensureFrameObjectId(frame: FabricObject): string | null {
  if (!isInfinityFrame(frame)) return null;
  const meta = frame as FrameMeta;
  const current =
    typeof meta.infinityObjectId === "string" ? meta.infinityObjectId.trim() : "";
  if (current) return current;
  const id = canvasObjectId();
  meta.infinityObjectId = id;
  return id;
}

export function frameIdOfObject(obj: FabricObject): string | null {
  if (isInfinityFrame(obj)) return ensureFrameObjectId(obj);
  const id = (obj as FrameMeta).infinityFrameId;
  return typeof id === "string" && id.trim() ? id.trim() : null;
}

function framesById(objects: FabricObject[]): Map<string, FabricObject> {
  const map = new Map<string, FabricObject>();
  for (const obj of objects) {
    if (!isInfinityFrame(obj)) continue;
    const id = ensureFrameObjectId(obj);
    if (id) map.set(id, obj);
  }
  return map;
}

/** Topmost frame whose box contains the point. Later canvas objects win. */
export function findFrameAtPoint(
  objects: FabricObject[],
  point: { x: number; y: number },
): FabricObject | null {
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const obj = objects[i]!;
    if (!isInfinityFrame(obj)) continue;
    if (pointInBox(point, objectSceneBox(obj))) return obj;
  }
  return null;
}

export function findFrameForObject(
  objects: FabricObject[],
  obj: FabricObject,
): FabricObject | null {
  if (isInfinityFrame(obj)) return null;
  return findFrameAtPoint(objects, objectCenter(obj));
}

/** Parent `obj` to the frame under its center, or clear membership outside frames. */
export function assignObjectToFrame(
  objects: FabricObject[],
  obj: FabricObject,
): boolean {
  if (isInfinityFrame(obj)) return false;
  const meta = obj as FrameMeta;
  const frame = findFrameForObject(objects, obj);
  const nextId = frame ? ensureFrameObjectId(frame) : null;
  const prev =
    typeof meta.infinityFrameId === "string" && meta.infinityFrameId.trim()
      ? meta.infinityFrameId.trim()
      : null;
  if (nextId === prev) return false;
  if (nextId) meta.infinityFrameId = nextId;
  else delete meta.infinityFrameId;
  return true;
}

export function assignObjectsToFrames(
  objects: FabricObject[],
  targets: FabricObject[],
): boolean {
  let changed = false;
  for (const obj of targets) {
    if (assignObjectToFrame(objects, obj)) changed = true;
  }
  return changed;
}

/** Objects sitting on a frame without membership yet (manual edits, paste). */
export function adoptLooseObjectsIntoFrames(objects: FabricObject[]): void {
  for (const obj of objects) {
    if (isInfinityFrame(obj)) {
      ensureFrameObjectId(obj);
      continue;
    }
    const meta = obj as FrameMeta;
    if (typeof meta.infinityFrameId === "string" && meta.infinityFrameId.trim()) {
      continue;
    }
    assignObjectToFrame(objects, obj);
  }
}

/** Keep each frame behind its children so clicks hit slide content first. */
export function restackFrameChildren(canvas: Canvas): void {
  const objects = canvas.getObjects();
  const frames = framesById(objects);
  if (frames.size === 0) return;

  for (const [frameId, frame] of frames) {
    const children = objects.filter((obj) => {
      if (isInfinityFrame(obj)) return false;
      return (obj as FrameMeta).infinityFrameId === frameId;
    });
    if (children.length === 0) continue;
    const frameIndex = objects.indexOf(frame);
    const minChild = Math.min(...children.map((child) => objects.indexOf(child)));
    if (frameIndex >= 0 && minChild >= 0 && frameIndex > minChild) {
      canvas.moveObjectTo(frame, minChild);
    }
  }
}

export function hydrateFrameMembership(canvas: Canvas): void {
  const objects = canvas.getObjects();
  adoptLooseObjectsIntoFrames(objects);
  restackFrameChildren(canvas);
}

/**
 * If the hit target is a frame, prefer a child (or any other object) under the
 * pointer so slide content stays selectable.
 */
export function preferFrameChildTarget(
  canvas: Canvas,
  hit: FabricObject | undefined,
  pointer: { x: number; y: number },
): FabricObject | undefined {
  if (!hit || !isInfinityFrame(hit)) return hit;
  const objects = canvas.getObjects();
  const frames = framesById(objects);
  const hitId = ensureFrameObjectId(hit);
  const hitIndex = objects.indexOf(hit);
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const obj = objects[i]!;
    if (obj === hit) continue;
    if (isInfinityFrame(obj)) continue;
    if (obj.visible === false || obj.evented === false) continue;
    const frameId = (obj as FrameMeta).infinityFrameId;
    const belongsToHit =
      Boolean(hitId) && typeof frameId === "string" && frameId === hitId;
    const stackedAbove = i > hitIndex;
    if (!belongsToHit && !stackedAbove) continue;
    if (belongsToHit && !pointInBox(pointer, objectSceneBox(hit))) continue;
    if (typeof frameId === "string" && frameId && !belongsToHit) {
      const parent = frames.get(frameId);
      if (parent && !pointInBox(pointer, objectSceneBox(parent))) continue;
    }
    try {
      if (obj.containsPoint(pointer as never)) return obj;
    } catch {
      if (pointInBox(pointer, objectSceneBox(obj))) return obj;
    }
  }
  return hit;
}
