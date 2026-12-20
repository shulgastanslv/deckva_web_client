import type { FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { objectFrameId } from "@/lib/infinity/frame-selection";
import type { InfinityManager } from "@/lib/infinity/manager";
import { useInfinityStore } from "@/store/useInfinityStore";

export function readObjectMarkId(obj: FabricObject | null): string | null {
  if (!obj) return null;
  const id = (obj as FabricObject & { infinityObjectId?: string }).infinityObjectId;
  return typeof id === "string" && id.trim() ? id.trim() : null;
}

function sortCanvasObjects<T extends FabricObject>(objects: T[]) {
  return objects.slice().sort((a, b) => {
    const top = (a.top ?? 0) - (b.top ?? 0);
    if (Math.abs(top) > 8) return top;
    return (a.left ?? 0) - (b.left ?? 0);
  });
}

export function listMarkedObjects(manager: InfinityManager): FabricObject[] {
  const marks = new Set(useInfinityStore.getState().publishMarks);
  if (marks.size === 0) return [];
  return sortCanvasObjects(
    manager.getObjects().filter((obj) => {
      const id = readObjectMarkId(obj);
      return Boolean(id && marks.has(id));
    }),
  );
}

export function hydratePublishMarks(
  manager: InfinityManager,
  objectIds: string[],
) {
  const live = new Set(
    manager
      .getObjects()
      .map((obj) => readObjectMarkId(obj))
      .filter((id): id is string => Boolean(id)),
  );
  useInfinityStore
    .getState()
    .setPublishMarks(objectIds.filter((id) => live.has(id)));
}

export function unmarkPublishIds(objectIds: string[]) {
  if (objectIds.length === 0) return;
  const drop = new Set(objectIds);
  const store = useInfinityStore.getState();
  store.setPublishMarks(store.publishMarks.filter((id) => !drop.has(id)));
}

export function syncPublishMarks(objectIds: string[]) {
  useInfinityStore
    .getState()
    .setPublishMarks([...new Set(objectIds.filter((id) => id.trim()))]);
}

export function togglePublishMark(manager: InfinityManager, obj: FabricObject) {
  const id = manager.ensureObjectId(obj);
  if (!id) return;
  const store = useInfinityStore.getState();
  const marks = new Set(store.publishMarks);
  const turningOn = !marks.has(id);
  if (turningOn) {
    marks.add(id);
    if (isInfinityFrame(obj)) {
      const frameId = objectFrameId(obj);
      for (const child of manager.getObjects()) {
        if (isInfinityFrame(child)) continue;
        if (frameId && objectFrameId(child) === frameId) {
          const childId = readObjectMarkId(child);
          if (childId) marks.delete(childId);
        }
      }
    } else {
      const parentId = objectFrameId(obj);
      if (parentId) marks.delete(parentId);
    }
  } else {
    marks.delete(id);
  }
  store.setPublishMarks([...marks]);
}
