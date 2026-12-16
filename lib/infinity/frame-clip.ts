import { Rect, type Canvas, type FabricImage, type FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";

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
  return {
    left: frame.left ?? 0,
    top: frame.top ?? 0,
    width: Math.max(1, (frame.width ?? 0) * (frame.scaleX ?? 1)),
    height: Math.max(1, (frame.height ?? 0) * (frame.scaleY ?? 1)),
  };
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
      // Relative clip in object local space — avoids absolutePositioned thrashing.
      obj.set({
        clipPath: new Rect({
          originX: "center",
          originY: "center",
          left: 0,
          top: 0,
          width: targetW / scaleX,
          height: targetH / scaleY,
          absolutePositioned: false,
        }),
        objectCaching: true,
      });
      continue;
    }

    obj.set({
      clipPath: new Rect({
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        absolutePositioned: true,
        originX: "left",
        originY: "top",
      }),
    });
  }
}

export function hydrateFrameClipsOnCanvas(canvas: Canvas): void {
  hydrateFrameClips(canvas.getObjects());
}
