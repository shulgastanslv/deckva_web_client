import type { FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";

type FrameChild = FabricObject & {
  infinityFrameId?: string;
};

/**
 * Translate every object parented to `frameId` by the same delta as the frame.
 * Soft parenting via `infinityFrameId` (Figma-like move-with-frame).
 */
export function translateFrameChildren(
  objects: FabricObject[],
  frameId: string,
  dx: number,
  dy: number,
): void {
  if (!frameId || (dx === 0 && dy === 0)) return;

  for (const obj of objects) {
    if (isInfinityFrame(obj)) continue;
    if ((obj as FrameChild).infinityFrameId !== frameId) continue;
    // Direct assign — avoid Fabric set() dirty/cache thrash every drag tick.
    obj.left = (obj.left ?? 0) + dx;
    obj.top = (obj.top ?? 0) + dy;
    const clip = obj.clipPath;
    if (clip?.absolutePositioned) {
      clip.left = (clip.left ?? 0) + dx;
      clip.top = (clip.top ?? 0) + dy;
      clip.setCoords();
    }
    obj.dirty = true;
    obj.setCoords();
  }
}
