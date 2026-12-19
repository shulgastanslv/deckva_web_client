import type { Canvas, FabricImage, FabricObject } from "fabric";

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
  infinityFitMode?: "cover" | "contain";
};

function isFabricImage(obj: FabricObject): obj is ImageMeta {
  return obj.type === "image" || obj.type === "Image";
}

/**
 * Apply stamped target size after loadFromJSON (Fabric resets width/height to natural).
 * Current left/top is treated as the frame origin; the image is cover-scaled and centered.
 */
export function fitImportedImages(canvas: Canvas): void {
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
    const originLeft = obj.left ?? 0;
    const originTop = obj.top ?? 0;
    const scaledW = naturalW * scale;
    const scaledH = naturalH * scale;
    obj.set({
      scaleX: scale,
      scaleY: scale,
      left: originLeft + (targetW - scaledW) / 2,
      top: originTop + (targetH - scaledH) / 2,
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
  next.infinityFitMode = fallback.mode ?? "cover";
  // Drop fake display size so Fabric keeps natural element metrics.
  delete next.width;
  delete next.height;
  delete next.scaleX;
  delete next.scaleY;
  return next;
}
