import type { Canvas, FabricImage, FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import {
  ensureFrameObjectId,
  findFrameForObject,
} from "@/lib/infinity/frame-parent";
import { isMediaObject } from "@/lib/infinity/media-objects";
import { isObjectLocked } from "@/lib/infinity/object-lock";

type FrameBgMeta = FabricObject & {
  infinityFrameBgSrc?: string;
  infinityObjectId?: string;
};

export type FrameBgOfferTarget = {
  frame: FabricObject;
  image: FabricImage;
  frameId: string;
};

function isCanvasImage(obj: FabricObject): obj is FabricImage {
  return (obj.type === "image" || obj.type === "Image") && !isMediaObject(obj);
}

export function frameHasBackgroundImage(frame: FabricObject): boolean {
  const src = (frame as FrameBgMeta).infinityFrameBgSrc;
  return typeof src === "string" && Boolean(src.trim());
}

/** Image sitting on a frame that still has no photo fill. */
export function findFrameBackgroundOffer(
  canvas: Canvas,
): FrameBgOfferTarget | null {
  const active = canvas.getActiveObjects();
  if (active.length !== 1) return null;
  const image = active[0]!;
  if (!isCanvasImage(image) || isObjectLocked(image)) return null;
  const frame = findFrameForObject(canvas.getObjects(), image);
  if (!frame || !isInfinityFrame(frame) || isObjectLocked(frame)) return null;
  if (frameHasBackgroundImage(frame)) return null;
  const frameId = ensureFrameObjectId(frame);
  if (!frameId) return null;
  return { frame, image, frameId };
}

export function imageSrcOf(image: FabricImage): string | null {
  const src = typeof image.getSrc === "function" ? image.getSrc() : "";
  return typeof src === "string" && src.trim() ? src.trim() : null;
}
