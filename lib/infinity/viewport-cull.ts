import type { Canvas, FabricObject } from "fabric";

const CULL_FLAG = "__viewportCulled" as const;

type Cullable = FabricObject & {
  [CULL_FLAG]?: boolean;
};

function isCulled(obj: FabricObject): boolean {
  return Boolean((obj as Cullable)[CULL_FLAG]);
}

function markCulled(obj: FabricObject, culled: boolean) {
  const target = obj as Cullable;
  if (culled) {
    if (!target.visible) return;
    target[CULL_FLAG] = true;
    target.visible = false;
    return;
  }
  if (!target[CULL_FLAG]) return;
  delete target[CULL_FLAG];
  target.visible = true;
}

/**
 * Hide objects outside the canvas viewport so Fabric skips paint + hit-tests.
 * Active selection always stays visible. Safe to call every pan/zoom frame.
 */
export function cullOffscreenObjects(canvas: Canvas): number {
  canvas.calcViewportBoundaries();
  const keep = new Set<FabricObject>(canvas.getActiveObjects());
  let changed = 0;

  for (const obj of canvas.getObjects()) {
    if (keep.has(obj)) {
      if (isCulled(obj)) {
        markCulled(obj, false);
        changed += 1;
      }
      continue;
    }

    let onScreen = true;
    try {
      onScreen = obj.isOnScreen();
    } catch {
      onScreen = true;
    }

    const shouldCull = !onScreen;
    if (shouldCull === isCulled(obj)) continue;
    markCulled(obj, shouldCull);
    changed += 1;
  }

  return changed;
}

/** Restore cull-hidden objects (e.g. before snapshot) without a paint. */
export function clearViewportCull(canvas: Canvas): number {
  let changed = 0;
  for (const obj of canvas.getObjects()) {
    if (!isCulled(obj)) continue;
    markCulled(obj, false);
    changed += 1;
  }
  return changed;
}

/** True when an object should participate in guides / expensive world math. */
export function isObjectInViewportForMath(obj: FabricObject): boolean {
  if (!obj.visible || isCulled(obj)) return false;
  try {
    return obj.isOnScreen();
  } catch {
    return true;
  }
}
