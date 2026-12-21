import { Rect, type Canvas, type FabricImage, type FabricObject } from "fabric";

import { applyObjectCachePolicy } from "@/lib/infinity/object-cache";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { objectSceneBox, type SceneBox } from "@/lib/infinity/frame-parent";
import { readMockupScreenHole } from "@/lib/infinity/render-insert";

type FrameMeta = FabricObject & {
  infinityObjectId?: string;
  infinityFrameId?: string;
  infinityInsertKind?: string;
};

type ImageMeta = FabricImage & {
  infinityTargetWidth?: number;
  infinityTargetHeight?: number;
  infinityInsertKind?: string;
  cropX?: number;
  cropY?: number;
  src?: string;
  getSrc?: () => string;
  getElement?: () => CanvasImageSource | undefined;
};

type ScreenClip = SceneBox & { radius: number };

function frameSize(frame: FabricObject): SceneBox {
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

function imageSrc(obj: ImageMeta) {
  if (typeof obj.getSrc === "function") {
    try {
      return obj.getSrc() || "";
    } catch {
      /* image is not ready */
    }
  }
  return typeof obj.src === "string" ? obj.src : "";
}

function imageElement(obj: ImageMeta): CanvasImageSource | null {
  if (typeof obj.getElement !== "function") return null;
  try {
    return obj.getElement() ?? null;
  } catch {
    return null;
  }
}

function looksLikeDeviceSrc(src: string) {
  return /\/mockups\/|iphone|ipad|macbook|imac|pixel[_-]|apple[_-]?watch|studio[_-]?display|pro[_-]?display/i.test(
    src,
  );
}

function isMockupImage(obj: FabricObject) {
  if (!isFabricImage(obj)) return false;
  if (obj.infinityInsertKind === "mockup") return true;
  if (looksLikeDeviceSrc(imageSrc(obj))) return true;
  const el = imageElement(obj);
  return Boolean(el && readMockupScreenHole(el));
}

function intersectBoxes(a: SceneBox, b: SceneBox): SceneBox {
  const left = Math.max(a.left, b.left);
  const top = Math.max(a.top, b.top);
  const right = Math.min(a.left + a.width, b.left + b.width);
  const bottom = Math.min(a.top + a.height, b.top + b.height);
  return {
    left,
    top,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}

function overlapRatio(inner: SceneBox, outer: SceneBox) {
  const hit = intersectBoxes(inner, outer);
  const area = inner.width * inner.height;
  if (area <= 0) return 0;
  return (hit.width * hit.height) / area;
}

function fittedImageBox(obj: ImageMeta): SceneBox {
  const scene = objectSceneBox(obj);
  const targetW =
    typeof obj.infinityTargetWidth === "number" && obj.infinityTargetWidth > 0
      ? obj.infinityTargetWidth
      : scene.width;
  const targetH =
    typeof obj.infinityTargetHeight === "number" && obj.infinityTargetHeight > 0
      ? obj.infinityTargetHeight
      : scene.height;
  return {
    left: scene.left + (scene.width - targetW) / 2,
    top: scene.top + (scene.height - targetH) / 2,
    width: targetW,
    height: targetH,
  };
}

function fallbackScreenBox(mockup: FabricObject): ScreenClip {
  const box = objectSceneBox(mockup);
  const insetX = box.width * 0.046;
  const insetY = box.height * 0.03;
  const width = Math.max(1, box.width - insetX * 2);
  const height = Math.max(1, box.height - insetY * 2);
  return {
    left: box.left + insetX,
    top: box.top + insetY,
    width,
    height,
    radius: Math.min(width, height) * 0.14,
  };
}

function mockupScreenClip(mockup: ImageMeta): ScreenClip {
  const fallback = fallbackScreenBox(mockup);
  const el = imageElement(mockup);
  if (!el) return fallback;
  const hole = readMockupScreenHole(el);
  if (!hole) return fallback;

  const scene = objectSceneBox(mockup);
  const sourceW =
    el instanceof HTMLImageElement
      ? el.naturalWidth || el.width
      : "width" in el
        ? Number(el.width)
        : 0;
  const sourceH =
    el instanceof HTMLImageElement
      ? el.naturalHeight || el.height
      : "height" in el
        ? Number(el.height)
        : 0;
  if (sourceW < 2 || sourceH < 2) return fallback;

  const cropX = mockup.cropX ?? 0;
  const cropY = mockup.cropY ?? 0;
  const objW = Math.max(1, mockup.width ?? sourceW);
  const objH = Math.max(1, mockup.height ?? sourceH);
  const scaleX = scene.width / objW;
  const scaleY = scene.height / objH;
  return {
    left: scene.left + (hole.x - cropX) * scaleX,
    top: scene.top + (hole.y - cropY) * scaleY,
    width: Math.max(1, hole.width * scaleX),
    height: Math.max(1, hole.height * scaleY),
    radius: Math.max(0, hole.radius * Math.min(scaleX, scaleY)),
  };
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
    rx?: number;
    ry?: number;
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
    rx?: number;
    ry?: number;
  };
  return (
    current.left === next.left &&
    current.top === next.top &&
    current.width === next.width &&
    current.height === next.height &&
    Boolean(current.absolutePositioned) === next.absolutePositioned &&
    current.originX === next.originX &&
    current.originY === next.originY &&
    (current.rx ?? 0) === (next.rx ?? 0) &&
    (current.ry ?? 0) === (next.ry ?? 0)
  );
}

function relativeClipFromScene(
  obj: FabricObject,
  sceneClip: SceneBox,
  radius = 0,
) {
  const scene = objectSceneBox(obj);
  const scaleX = Math.max(1e-6, obj.scaleX ?? 1);
  const scaleY = Math.max(1e-6, obj.scaleY ?? 1);
  const objCenterX = scene.left + scene.width / 2;
  const objCenterY = scene.top + scene.height / 2;
  const clipCenterX = sceneClip.left + sceneClip.width / 2;
  const clipCenterY = sceneClip.top + sceneClip.height / 2;
  const localRadiusX = radius / scaleX;
  const localRadiusY = radius / scaleY;
  return {
    originX: "center" as const,
    originY: "center" as const,
    left: (clipCenterX - objCenterX) / scaleX,
    top: (clipCenterY - objCenterY) / scaleY,
    width: Math.max(0.5, sceneClip.width / scaleX),
    height: Math.max(0.5, sceneClip.height / scaleY),
    rx: localRadiusX,
    ry: localRadiusY,
    absolutePositioned: false,
  };
}

function stackScreensBehindMockups(canvas: Canvas) {
  const objects = canvas.getObjects();
  const mockups = objects.filter(isMockupImage);
  for (const mockup of mockups) {
    const screen = mockupScreenClip(mockup as ImageMeta);
    const mockupIndex = objects.indexOf(mockup);
    if (mockupIndex < 0) continue;
    for (const obj of objects) {
      if (obj === mockup || isInfinityFrame(obj) || isMockupImage(obj)) continue;
      if (!isFabricImage(obj)) continue;
      if (overlapRatio(objectSceneBox(obj), screen) < 0.35) continue;
      const index = canvas.getObjects().indexOf(obj);
      const currentMockupIndex = canvas.getObjects().indexOf(mockup);
      if (index > currentMockupIndex) {
        canvas.moveObjectTo(obj, currentMockupIndex);
      }
    }
  }
}

/**
 * Clip slide content to its parent frame.
 * Images use a relative clip (cache-friendly). Other objects use absolute frame bounds.
 * Screenshots sitting on device mockups are clipped to the mockup screen.
 */
export function hydrateFrameClips(objects: FabricObject[]): void {
  const frames = buildFrameIndex(objects);
  if (frames.size === 0) return;

  const mockupsByFrame = new Map<string, ImageMeta[]>();
  for (const obj of objects) {
    if (!isMockupImage(obj) || !isFabricImage(obj)) continue;
    const frameId = (obj as FrameMeta).infinityFrameId;
    if (typeof frameId !== "string" || !frameId) continue;
    const list = mockupsByFrame.get(frameId) ?? [];
    list.push(obj);
    mockupsByFrame.set(frameId, list);
  }

  for (const obj of objects) {
    if (isInfinityFrame(obj)) continue;
    const frameId = (obj as FrameMeta).infinityFrameId;
    if (typeof frameId !== "string" || !frameId) continue;
    const frame = frames.get(frameId);
    if (!frame) continue;

    const box = frameSize(frame);

    if (isFabricImage(obj)) {
      let sceneClip = intersectBoxes(fittedImageBox(obj), box);
      let radius = 0;
      if (!isMockupImage(obj)) {
        const mockups = mockupsByFrame.get(frameId) ?? [];
        for (const mockup of mockups) {
          const screen = mockupScreenClip(mockup);
          if (overlapRatio(objectSceneBox(obj), screen) < 0.3) continue;
          sceneClip = intersectBoxes(sceneClip, screen);
          radius = screen.radius;
          break;
        }
      }
      if (sceneClip.width < 1 || sceneClip.height < 1) {
        sceneClip = { ...box, width: 0.5, height: 0.5 };
      }
      const next = relativeClipFromScene(obj, sceneClip, radius);
      if (!clipMatches(obj.clipPath, next)) {
        obj.set({ clipPath: new Rect(next), dirty: true });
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
      obj.set({ clipPath: new Rect(next), dirty: true });
    }
    applyObjectCachePolicy(obj);
  }
}

export function hydrateFrameClipsOnCanvas(canvas: Canvas): void {
  stackScreensBehindMockups(canvas);
  hydrateFrameClips(canvas.getObjects());
}
