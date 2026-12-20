import type { FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import {
  objectCenter,
  objectSceneBox,
  pointInBox,
  type SceneBox,
} from "@/lib/infinity/frame-parent";

type FrameMeta = FabricObject & {
  infinityObjectId?: string;
  infinityFrameId?: string;
  infinityGroupId?: string;
};

export function objectFrameId(obj: FabricObject): string | null {
  if (isInfinityFrame(obj)) {
    const id = (obj as FrameMeta).infinityObjectId;
    return typeof id === "string" && id.trim() ? id.trim() : null;
  }
  const frameId = (obj as FrameMeta).infinityFrameId;
  return typeof frameId === "string" && frameId.trim() ? frameId.trim() : null;
}

export function objectGroupId(obj: FabricObject): string | null {
  const id = (obj as FrameMeta).infinityGroupId;
  return typeof id === "string" && id.trim() ? id.trim() : null;
}

export function boxContainsBox(
  outer: SceneBox,
  inner: SceneBox,
  pad = 1,
): boolean {
  return (
    inner.left >= outer.left - pad &&
    inner.top >= outer.top - pad &&
    inner.left + inner.width <= outer.left + outer.width + pad &&
    inner.top + inner.height <= outer.top + outer.height + pad
  );
}

/** Visual corners of a frame, including stroke. */
export function frameCornerBox(frame: FabricObject): SceneBox {
  try {
    const bound = frame.getBoundingRect();
    return {
      left: bound.left,
      top: bound.top,
      width: Math.max(1, bound.width),
      height: Math.max(1, bound.height),
    };
  } catch {
    return objectSceneBox(frame);
  }
}

function frameChildren<T extends FabricObject>(
  frame: T,
  all: T[],
): T[] {
  const id = objectFrameId(frame);
  const box = objectSceneBox(frame);
  return all.filter((candidate) => {
    if (isInfinityFrame(candidate)) return false;
    const childFrameId = objectFrameId(candidate);
    if (childFrameId) return Boolean(id) && childFrameId === id;
    return pointInBox(objectCenter(candidate), box);
  });
}

/**
 * Marquee inside a frame should pick slide objects, not the frame itself.
 * Keep the frame only when the marquee fully contains it (or there is no marquee
 * and the click landed on the frame).
 */
export function collapseSelectionToFrames<T extends FabricObject>(
  selected: T[],
  all: T[] = selected,
  marquee?: SceneBox | null,
): T[] {
  const selectedSet = new Set<T>(selected);
  const dropFrames = new Set<T>();
  const dropChildren = new Set<T>();

  for (const obj of selected) {
    if (!isInfinityFrame(obj)) continue;
    const children = frameChildren(obj, all);
    const selectedChildren = children.filter((child) => selectedSet.has(child));
    const frameFullyInMarquee = Boolean(
      marquee && boxContainsBox(marquee, frameCornerBox(obj)),
    );

    if (marquee && !frameFullyInMarquee) {
      dropFrames.add(obj);
      continue;
    }
    if (marquee === null && selectedChildren.length > 0) {
      dropFrames.add(obj);
      continue;
    }
    for (const child of selectedChildren) dropChildren.add(child);
  }

  if (dropFrames.size === 0 && dropChildren.size === 0) return selected;
  return selected.filter(
    (obj) => !dropFrames.has(obj) && !dropChildren.has(obj),
  );
}

/** Include slide children and other members of the same group. */
export function expandSelectionMembers<T extends FabricObject>(
  selected: T[],
  all: T[],
): T[] {
  const out = new Set<T>(selected);
  const frameIds = new Set<string>();
  const groupIds = new Set<string>();
  for (const obj of selected) {
    if (isInfinityFrame(obj)) {
      const id = objectFrameId(obj);
      if (id) frameIds.add(id);
    }
    const groupId = objectGroupId(obj);
    if (groupId) groupIds.add(groupId);
  }
  if (frameIds.size === 0 && groupIds.size === 0) return selected;
  for (const obj of all) {
    const groupId = objectGroupId(obj);
    if (groupId && groupIds.has(groupId)) out.add(obj);
    if (isInfinityFrame(obj)) continue;
    const frameId = objectFrameId(obj);
    if (frameId && frameIds.has(frameId)) out.add(obj);
  }
  return [...out];
}

export function framesInSelection<T extends FabricObject>(selected: T[]): T[] {
  return selected.filter((obj) => isInfinityFrame(obj));
}
