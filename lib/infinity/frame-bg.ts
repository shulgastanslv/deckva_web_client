import {
  FabricImage,
  Pattern,
  type Canvas,
  type FabricObject,
} from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import {
  applyImageFx,
  readImageFx,
  type ImageFxState,
} from "@/lib/infinity/image-fx";
import { FRAME_H, FRAME_W } from "@/lib/infinity/types";

export type FrameBgMeta = FabricObject & {
  infinityFrameBgSrc?: string;
  infinityFrameBgColor?: string;
  infinityImageFx?: Partial<ImageFxState>;
  infinityBaseFill?: string;
};

function fxIsActive(state: ImageFxState) {
  return (
    state.preset !== "none" ||
    state.blur > 0 ||
    state.vignette > 0 ||
    state.brightness !== 0 ||
    state.contrast !== 0 ||
    state.saturation !== 0
  );
}

function patternSource(img: FabricImage): CanvasImageSource | null {
  const filtered = (img as FabricImage & { _filteredEl?: HTMLCanvasElement })
    ._filteredEl;
  if (filtered) return filtered;
  const el = img.getElement();
  return el ?? null;
}

function frameBox(frame: FabricObject): { width: number; height: number } {
  return {
    width: Math.max(1, (frame.width ?? FRAME_W) * (frame.scaleX ?? 1)),
    height: Math.max(1, (frame.height ?? FRAME_H) * (frame.scaleY ?? 1)),
  };
}

function solidFallback(frame: FrameBgMeta): string {
  if (
    typeof frame.infinityFrameBgColor === "string" &&
    frame.infinityFrameBgColor.trim()
  ) {
    return frame.infinityFrameBgColor.trim();
  }
  if (typeof frame.fill === "string" && frame.fill.trim()) {
    return frame.fill.trim();
  }
  return "#ffffff";
}

/** Cover-scale pattern so the photo fills the frame without a separate Image layer. */
export async function applyFrameBackground(frame: FrameBgMeta): Promise<void> {
  const src = frame.infinityFrameBgSrc;
  if (typeof src !== "string" || !src.trim()) return;

  try {
    const img = await FabricImage.fromURL(src, {
      crossOrigin: "anonymous",
    });
    const fx = readImageFx(frame);
    if (fxIsActive(fx)) {
      await applyImageFx(img, fx);
    }
    const el = patternSource(img);
    if (!el) return;

    const naturalW = Math.max(1, img.width ?? 1);
    const naturalH = Math.max(1, img.height ?? 1);
    const box = frameBox(frame);
    const scale = Math.max(box.width / naturalW, box.height / naturalH);
    const offsetX = (box.width - naturalW * scale) / 2;
    const offsetY = (box.height - naturalH * scale) / 2;

    if (typeof frame.infinityBaseFill === "string" && frame.infinityBaseFill) {
      frame.infinityFrameBgColor = frame.infinityBaseFill;
    } else if (typeof frame.fill === "string" && frame.fill) {
      frame.infinityFrameBgColor = frame.fill;
    } else if (!frame.infinityFrameBgColor) {
      frame.infinityFrameBgColor = "#ffffff";
    }

    frame.set(
      "fill",
      new Pattern({
        source: el,
        repeat: "no-repeat",
        patternTransform: [scale, 0, 0, scale, offsetX, offsetY],
      }),
    );
    frame.set("dirty", true);
  } catch {
    // Keep solid fill if the remote image fails.
  }
}

export function clearFrameBackgroundImage(frame: FrameBgMeta): void {
  const color = solidFallback(frame);
  delete frame.infinityFrameBgSrc;
  frame.infinityFrameBgColor = color;
  frame.set("fill", color);
  frame.set("dirty", true);
}

/** Cover-scale pattern so the photo fills the frame without a separate Image layer. */
export async function applyFrameBackgrounds(canvas: Canvas): Promise<void> {
  const frames = canvas
    .getObjects()
    .filter((obj): obj is FrameBgMeta => isInfinityFrame(obj));

  await Promise.all(frames.map((frame) => applyFrameBackground(frame)));

  // Caller paints once after load; skip mid-hydrate flash when silenced.
  if (canvas.renderOnAddRemove) {
    canvas.requestRenderAll();
  }
}

/** Before save: Pattern fills don't round-trip cleanly — restore solid + keep src. */
export function stripFramePatternsForSave(
  objects: Record<string, unknown>[],
): void {
  for (const obj of objects) {
    if (!obj || typeof obj !== "object") continue;
    if (obj.infinityKind !== "frame" && obj.name !== "frame") continue;
    const src = obj.infinityFrameBgSrc;
    if (typeof src !== "string" || !src) continue;
    const color =
      typeof obj.infinityFrameBgColor === "string" && obj.infinityFrameBgColor
        ? obj.infinityFrameBgColor
        : typeof obj.fill === "string"
          ? obj.fill
          : "#ffffff";
    obj.fill = color;
  }
}
