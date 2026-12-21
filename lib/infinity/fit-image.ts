import type { Canvas, FabricImage, FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { objectSceneBox } from "@/lib/infinity/frame-parent";

export type ImageFitTarget = {
  width: number;
  height: number;
  mode?: "cover" | "contain";
};

/** Cover/contain scale so a natural-sized image fills a target box. */
export function scaleToFitBox(
  naturalWidth: number,
  naturalHeight: number,
  targetWidth: number,
  targetHeight: number,
  mode: "cover" | "contain" = "cover",
): number {
  const w = Math.max(1, naturalWidth);
  const h = Math.max(1, naturalHeight);
  const tw = Math.max(1, targetWidth);
  const th = Math.max(1, targetHeight);
  return mode === "contain"
    ? Math.min(tw / w, th / h)
    : Math.max(tw / w, th / h);
}

type ImageMeta = FabricImage & {
  infinityTargetWidth?: number;
  infinityTargetHeight?: number;
  infinityTargetLeft?: number;
  infinityTargetTop?: number;
  infinityFitMode?: "cover" | "contain";
  infinityFrameId?: string;
};

type FrameMeta = FabricObject & {
  infinityObjectId?: string;
};

function isFabricImage(obj: FabricObject): obj is ImageMeta {
  return obj.type === "image" || obj.type === "Image";
}

function frameOrigin(frame: FabricObject): { left: number; top: number } {
  const box = objectSceneBox(frame);
  return { left: box.left, top: box.top };
}

function near(a: number, b: number, eps = 0.75) {
  return Math.abs(a - b) <= eps;
}

/**
 * Apply stamped target size after loadFromJSON (Fabric resets width/height to natural).
 * Fit from the parent frame origin. A save already stores the fitted transform, so a
 * second pass must not treat the fitted left/top as a fresh origin.
 */
export function fitImportedImages(canvas: Canvas): void {
  const frames = new Map<string, FabricObject>();
  for (const obj of canvas.getObjects()) {
    if (!isInfinityFrame(obj)) continue;
    const id = (obj as FrameMeta).infinityObjectId;
    if (typeof id === "string" && id) frames.set(id, obj);
  }

  for (const obj of canvas.getObjects()) {
    if (!isFabricImage(obj)) continue;
    const targetW = obj.infinityTargetWidth;
    const targetH = obj.infinityTargetHeight;
    if (!(typeof targetW === "number" && targetW > 0)) continue;
    if (!(typeof targetH === "number" && targetH > 0)) continue;

    const naturalW = Math.max(1, obj.width ?? 1);
    const naturalH = Math.max(1, obj.height ?? 1);
    const scale = scaleToFitBox(
      naturalW,
      naturalH,
      targetW,
      targetH,
      obj.infinityFitMode ?? "cover",
    );
    const scaledW = naturalW * scale;
    const scaledH = naturalH * scale;
    const frameId =
      typeof obj.infinityFrameId === "string" ? obj.infinityFrameId : "";
    const frame = frameId ? frames.get(frameId) : undefined;
    const origin = frame
      ? frameOrigin(frame)
      : { left: obj.left ?? 0, top: obj.top ?? 0 };
    const frameW = frame
      ? Math.max(1, (frame.width ?? 0) * (frame.scaleX ?? 1))
      : targetW;
    const frameH = frame
      ? Math.max(1, (frame.height ?? 0) * (frame.scaleY ?? 1))
      : targetH;
    const relLeft = obj.infinityTargetLeft;
    const relTop = obj.infinityTargetTop;
    const hasRel =
      typeof relLeft === "number" &&
      Number.isFinite(relLeft) &&
      typeof relTop === "number" &&
      Number.isFinite(relTop);
    const fullBleed =
      Boolean(frame) &&
      Math.abs(targetW - frameW) < 2 &&
      Math.abs(targetH - frameH) < 2;
    const boxLeft = frame
      ? hasRel
        ? origin.left + relLeft
        : fullBleed
          ? origin.left
          : (obj.left ?? origin.left)
      : (obj.left ?? 0);
    const boxTop = frame
      ? hasRel
        ? origin.top + relTop
        : fullBleed
          ? origin.top
          : (obj.top ?? origin.top)
      : (obj.top ?? 0);
    const expectedLeft = boxLeft + (targetW - scaledW) / 2;
    const expectedTop = boxTop + (targetH - scaledH) / 2;
    const scaleX = obj.scaleX ?? 1;
    const scaleY = obj.scaleY ?? 1;
    const alreadyScaled = near(scaleX, scale, 0.002) && near(scaleY, scale, 0.002);
    const left = obj.left ?? 0;
    const top = obj.top ?? 0;
    const atExpected = near(left, expectedLeft) && near(top, expectedTop);
    if (alreadyScaled && atExpected) continue;

    let shouldFit = !alreadyScaled;
    if (alreadyScaled && frame && !atExpected) {
      const dx = (targetW - scaledW) / 2;
      const dy = (targetH - scaledH) / 2;
      const driftX = left - expectedLeft;
      const driftY = top - expectedTop;
      const stepsX = Math.abs(dx) > 0.5 ? Math.round(driftX / dx) : 0;
      const stepsY = Math.abs(dy) > 0.5 ? Math.round(driftY / dy) : 0;
      const repeatedX =
        Math.abs(dx) <= 0.5
          ? near(driftX, 0)
          : stepsX >= 1 && near(driftX, stepsX * dx, 1.25);
      const repeatedY =
        Math.abs(dy) <= 0.5
          ? near(driftY, 0)
          : stepsY >= 1 && near(driftY, stepsY * dy, 1.25);
      const atFrameOrigin =
        near(left, origin.left) && near(top, origin.top);
      shouldFit = (repeatedX && repeatedY) || atFrameOrigin;
    }

    if (!shouldFit) continue;

    obj.set({
      scaleX: scale,
      scaleY: scale,
      left: expectedLeft,
      top: expectedTop,
    });
    obj.setCoords();
  }
}

/**
 * Stamp display size onto image JSON before load. Fabric will overwrite
 * width/height with the element’s natural size; we restore via scale.
 */
export function stampImageFitTarget(
  obj: Record<string, unknown>,
  fallback: ImageFitTarget,
): Record<string, unknown> {
  const type = typeof obj.type === "string" ? obj.type.toLowerCase() : "";
  if (type !== "image") return obj;

  const width =
    typeof obj.width === "number" && obj.width > 0 ? obj.width : fallback.width;
  const height =
    typeof obj.height === "number" && obj.height > 0
      ? obj.height
      : fallback.height;

  const next = { ...obj };
  next.infinityTargetWidth = width;
  next.infinityTargetHeight = height;
  if (typeof obj.left === "number") next.infinityTargetLeft = obj.left;
  if (typeof obj.top === "number") next.infinityTargetTop = obj.top;
  next.infinityFitMode =
    obj.infinityFitMode === "contain" || obj.infinityFitMode === "cover"
      ? obj.infinityFitMode
      : (fallback.mode ?? "cover");
  // Drop fake display size so Fabric keeps natural element metrics.
  delete next.width;
  delete next.height;
  delete next.scaleX;
  delete next.scaleY;
  return next;
}
