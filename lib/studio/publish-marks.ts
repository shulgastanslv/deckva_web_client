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

export function isObjectPublishIncluded(
  manager: InfinityManager,
  obj: FabricObject,
): boolean {
  const store = useInfinityStore.getState();
  const id = readObjectMarkId(obj);
  if (id && store.publishExcluded.includes(id)) return false;
  if (id && store.publishMarks.includes(id)) return true;
  return manager.getActiveObjects().includes(obj);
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

export function listPublishObjects(manager: InfinityManager): FabricObject[] {
  return sortCanvasObjects(
    manager.getObjects().filter((obj) => {
      if (obj.visible === false) return false;
      return isObjectPublishIncluded(manager, obj);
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
  const store = useInfinityStore.getState();
  store.setPublishMarks(objectIds.filter((id) => live.has(id)));
  store.setPublishExcluded([]);
}

export function unmarkPublishIds(objectIds: string[]) {
  if (objectIds.length === 0) return;
  const drop = new Set(objectIds);
  const store = useInfinityStore.getState();
  store.setPublishMarks(store.publishMarks.filter((id) => !drop.has(id)));
  store.setPublishExcluded([
    ...new Set([...store.publishExcluded, ...objectIds]),
  ]);
}

export function syncPublishMarks(objectIds: string[]) {
  const store = useInfinityStore.getState();
  store.setPublishMarks([...new Set(objectIds.filter((id) => id.trim()))]);
  store.setPublishExcluded([]);
}

function excludeChildOrFrame(
  manager: InfinityManager,
  obj: FabricObject,
  marks: Set<string>,
  excluded: Set<string>,
) {
  if (isInfinityFrame(obj)) {
    const frameId = objectFrameId(obj);
    for (const child of manager.getObjects()) {
      if (isInfinityFrame(child)) continue;
      if (frameId && objectFrameId(child) === frameId) {
        const childId = manager.ensureObjectId(child);
        if (!childId) continue;
        marks.delete(childId);
        excluded.add(childId);
      }
    }
    return;
  }
  const parentId = objectFrameId(obj);
  if (!parentId) return;
  marks.delete(parentId);
  excluded.add(parentId);
}

export function togglePublishMark(manager: InfinityManager, obj: FabricObject) {
  const id = manager.ensureObjectId(obj);
  if (!id) return;
  const store = useInfinityStore.getState();
  const marks = new Set(store.publishMarks);
  const excluded = new Set(store.publishExcluded);
  const turningOn = !isObjectPublishIncluded(manager, obj);
  if (turningOn) {
    excluded.delete(id);
    marks.add(id);
    excludeChildOrFrame(manager, obj, marks, excluded);
  } else {
    marks.delete(id);
    excluded.add(id);
  }
  store.setPublishMarks([...marks]);
  store.setPublishExcluded([...excluded]);
}
