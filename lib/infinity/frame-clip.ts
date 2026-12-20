import { Rect, type Canvas, type FabricImage, type FabricObject } from "fabric";

import { applyObjectCachePolicy } from "@/lib/infinity/object-cache";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { objectSceneBox } from "@/lib/infinity/frame-parent";

type FrameMeta = FabricObject & {
  infinityObjectId?: string;
  infinityFrameId?: string;
};

type ImageMeta = FabricImage & {
  infinityTargetWidth?: number;
  infinityTargetHeight?: number;
};

function frameSize(frame: FabricObject): {
  left: number;
  top: number;
  width: number;
  height: number;
} {
  return objectSceneBox(frame);
}

function buildFrameIndex(objects: FabricObject[]): Map<string, FabricObject> {
  const map = new Map<string, FabricObject>();
  for (const obj of objects) {
    if (!isInfinityFrame(obj)) continue;
    const id = (obj as FrameMeta).infinityObjectId;
    if (typeof id === "string" && id) map.set(id, obj);
  }
  return map;
}

function isFabricImage(obj: FabricObject): obj is ImageMeta {
  return obj.type === "image" || obj.type === "Image";
}

function clipMatches(
  clip: unknown,
  next: {
    left: number;
    top: number;
    width: number;
    height: number;
    absolutePositioned: boolean;
    originX: "left" | "center" | "right";
    originY: "top" | "center" | "bottom";
  },
) {
  if (!clip || typeof clip !== "object") return false;
  const current = clip as {
    left?: number;
    top?: number;
    width?: number;
    height?: number;
    absolutePositioned?: boolean;
    originX?: string;
    originY?: string;
  };
  return (
    current.left === next.left &&
    current.top === next.top &&
    current.width === next.width &&
    current.height === next.height &&
    Boolean(current.absolutePositioned) === next.absolutePositioned &&
    current.originX === next.originX &&
    current.originY === next.originY
  );
}

/**
 * Clip slide content to its parent frame.
 * Images use a relative clip (cache-friendly). Other objects use absolute frame bounds.
 */
export function hydrateFrameClips(objects: FabricObject[]): void {
  const frames = buildFrameIndex(objects);
  if (frames.size === 0) return;

  for (const obj of objects) {
    if (isInfinityFrame(obj)) continue;
    const frameId = (obj as FrameMeta).infinityFrameId;
    if (typeof frameId !== "string" || !frameId) continue;
    const frame = frames.get(frameId);
    if (!frame) continue;

    const box = frameSize(frame);

    if (isFabricImage(obj)) {
      const scaleX = Math.max(1e-6, obj.scaleX ?? 1);
      const scaleY = Math.max(1e-6, obj.scaleY ?? 1);
      const targetW =
        typeof obj.infinityTargetWidth === "number" && obj.infinityTargetWidth > 0
          ? obj.infinityTargetWidth
          : box.width;
      const targetH =
        typeof obj.infinityTargetHeight === "number" && obj.infinityTargetHeight > 0
          ? obj.infinityTargetHeight
          : box.height;
      const next = {
        originX: "center" as const,
        originY: "center" as const,
        left: 0,
        top: 0,
        width: targetW / scaleX,
        height: targetH / scaleY,
        absolutePositioned: false,
      };
      // Relative clip in object local space — avoids absolutePositioned thrashing.
      if (!clipMatches(obj.clipPath, next)) {
        obj.set({ clipPath: new Rect(next) });
      }
      applyObjectCachePolicy(obj);
      continue;
    }

    const next = {
      left: box.left,
      top: box.top,
      width: box.width,
      height: box.height,
      absolutePositioned: true,
      originX: "left" as const,
      originY: "top" as const,
    };
    if (!clipMatches(obj.clipPath, next)) {
      obj.set({ clipPath: new Rect(next) });
    }
    applyObjectCachePolicy(obj);
  }
}

export function hydrateFrameClipsOnCanvas(canvas: Canvas): void {
  hydrateFrameClips(canvas.getObjects());
}
