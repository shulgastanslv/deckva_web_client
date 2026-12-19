import type { FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";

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

/**
 * Marquee / select-all should pick slides, not every child sitting on them.
 * Children stay selected only when their parent frame is not in the set.
 */
export function collapseSelectionToFrames<T extends FabricObject>(
  selected: T[],
): T[] {
  const frameIds = new Set<string>();
  for (const obj of selected) {
    if (!isInfinityFrame(obj)) continue;
    const id = objectFrameId(obj);
    if (id) frameIds.add(id);
  }
  if (frameIds.size === 0) return selected;
  return selected.filter((obj) => {
    if (isInfinityFrame(obj)) return true;
    const frameId = objectFrameId(obj);
    return !frameId || !frameIds.has(frameId);
  });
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
