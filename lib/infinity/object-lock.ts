import type { FabricObject } from "fabric";

type LockMeta = FabricObject & {
  infinityLocked?: boolean;
};

export function isObjectLocked(obj: FabricObject | null | undefined): boolean {
  if (!obj) return false;
  const meta = obj as LockMeta;
  if (typeof meta.infinityLocked === "boolean") return meta.infinityLocked;
  return Boolean(obj.lockMovementX && obj.lockMovementY);
}

/** Pin/lock: freeze move, scale, rotate; hide transform handles. */
export function applyObjectLock(obj: FabricObject, locked: boolean) {
  const meta = obj as LockMeta;
  meta.infinityLocked = locked;
  obj.set({
    lockMovementX: locked,
    lockMovementY: locked,
    lockScalingX: locked,
    lockScalingY: locked,
    lockRotation: locked,
    lockSkewingX: locked,
    lockSkewingY: locked,
    hasControls: !locked,
  });
}

export function hydrateObjectLocks(objects: FabricObject[]) {
  for (const obj of objects) {
    if (isObjectLocked(obj)) applyObjectLock(obj, true);
  }
}

/** ActiveSelection ignores child lock flags — freeze the group if any member is pinned. */
export function syncActiveSelectionLock(
  active: FabricObject | null | undefined,
  members: FabricObject[],
) {
  if (!active || members.length < 2) return;
  if (active === members[0]) return;
  applyObjectLock(active, members.some((obj) => isObjectLocked(obj)));
}
