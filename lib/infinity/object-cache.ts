import type { FabricObject } from "fabric";

import { isMediaObject } from "@/lib/infinity/media-objects-meta";

function objectType(obj: FabricObject) {
  return String(obj.type ?? "").toLowerCase();
}

/**
 * Cache text and images. Simple frames and shapes draw faster without a cache canvas,
 * especially while the viewport zooms. Clip paths still force their own cache in Fabric.
 */
export function shouldCacheCanvasObject(obj: FabricObject): boolean {
  if (isMediaObject(obj)) return false;
  const type = objectType(obj);
  if (
    type === "textbox" ||
    type === "i-text" ||
    type === "text" ||
    type === "image" ||
    type === "path" ||
    type === "group"
  ) {
    return true;
  }
  return Boolean(obj.shadow);
}

export function applyObjectCachePolicy(obj: FabricObject) {
  const next = shouldCacheCanvasObject(obj);
  if (obj.objectCaching !== next) obj.objectCaching = next;
}

export function applyObjectCachePolicyOnCanvas(objects: FabricObject[]) {
  for (const obj of objects) applyObjectCachePolicy(obj);
}
