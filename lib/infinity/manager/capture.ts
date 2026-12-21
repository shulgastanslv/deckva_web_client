import { FabricObject } from "fabric";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { applyFrameBackgrounds } from "@/lib/infinity/frame-bg";
import { hydrateFrameClipsOnCanvas } from "@/lib/infinity/frame-clip";
import { objectSceneBox } from "@/lib/infinity/frame-parent";
import {
  prepareCanvasObjectsForPaint,
  waitForCanvasImages,
} from "@/lib/infinity/serialize";
import type { InfinityMeta } from "@/lib/infinity/manager-chrome";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";

const CAPTURE_MULTIPLIER = 2;

type CaptureCanvas = InfinityManager["canvas"] & {
  wrapperEl?: HTMLElement;
  lowerCanvasEl?: HTMLCanvasElement;
  upperCanvasEl?: HTMLCanvasElement;
};

function captureChrome(mgr: InfinityManager): HTMLElement[] {
  const canvas = mgr.canvas as CaptureCanvas;
  const chrome: HTMLElement[] = [];
  if (canvas.wrapperEl) chrome.push(canvas.wrapperEl);
  if (canvas.lowerCanvasEl) chrome.push(canvas.lowerCanvasEl);
  if (canvas.upperCanvasEl) chrome.push(canvas.upperCanvasEl);
  return chrome;
}

const captureLocks = new WeakMap<
  InfinityManager,
  { depth: number; previous: string[]; chrome: HTMLElement[] }
>();

/** Fabric export resizes and zooms the live canvas. Keep that off screen. */
export function beginCanvasCapture(mgr: InfinityManager): () => void {
  const current = captureLocks.get(mgr);
  if (current) {
    current.depth += 1;
  } else {
    const chrome = captureChrome(mgr);
    const previous = chrome.map((el) => el.style.visibility);
    for (const el of chrome) el.style.visibility = "hidden";
    captureLocks.set(mgr, { depth: 1, previous, chrome });
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const lock = captureLocks.get(mgr);
    if (!lock) return;
    lock.depth -= 1;
    if (lock.depth > 0) return;
    lock.chrome.forEach((el, index) => {
      el.style.visibility = lock.previous[index] ?? "";
    });
    captureLocks.delete(mgr);
    mgr.canvas.requestRenderAll();
  };
}

function withCanvasCapture<T>(mgr: InfinityManager, run: () => T): T {
  const release = beginCanvasCapture(mgr);
  try {
    return run();
  } finally {
    release();
  }
}

function frameSceneRect(obj: FabricObject): {
  left: number;
  top: number;
  width: number;
  height: number;
} {
  const width = Math.max(1, (obj.width ?? 0) * (obj.scaleX ?? 1));
  const height = Math.max(1, (obj.height ?? 0) * (obj.scaleY ?? 1));
  const left = obj.left ?? 0;
  const top = obj.top ?? 0;
  return {
    left:
      obj.originX === "center"
        ? left - width / 2
        : obj.originX === "right"
          ? left - width
          : left,
    top:
      obj.originY === "center"
        ? top - height / 2
        : obj.originY === "bottom"
          ? top - height
          : top,
    width,
    height,
  };
}

function framePreviewFill(obj: FabricObject): string {
  const meta = obj as InfinityMeta & { infinityFrameBgColor?: string };
  const bg =
    typeof meta.infinityFrameBgColor === "string"
      ? meta.infinityFrameBgColor.trim()
      : "";
  if (bg && bg !== "transparent") return bg;
  if (typeof obj.fill === "string") {
    const fill = obj.fill.trim();
    if (fill && fill !== "transparent") return fill;
  }
  return "#ffffff";
}

/** JPEG has no alpha: transparent canvas pixels become black unless flattened. */
function flattenDataUrl(
  source: HTMLCanvasElement,
  fill: string,
  format: "png" | "jpeg",
  quality: number,
): string {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, source.width);
  canvas.height = Math.max(1, source.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return source.toDataURL(
      format === "png" ? "image/png" : "image/jpeg",
      quality,
    );
  }
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0);
  return format === "png"
    ? canvas.toDataURL("image/png")
    : canvas.toDataURL("image/jpeg", quality);
}

function nextPaint(): Promise<void> {
  if (typeof requestAnimationFrame !== "function") return Promise.resolve();
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

/** True when a snapshot is a flat plate with no slide content. */
export function canvasLooksFlat(source: HTMLCanvasElement): boolean {
  const width = source.width;
  const height = source.height;
  if (width < 2 || height < 2) return true;
  const probe = document.createElement("canvas");
  probe.width = 24;
  probe.height = 30;
  const ctx = probe.getContext("2d");
  if (!ctx) return false;
  ctx.drawImage(source, 0, 0, probe.width, probe.height);
  const pixels = ctx.getImageData(0, 0, probe.width, probe.height).data;
  let min = 255;
  let max = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const luma = (pixels[i]! + pixels[i + 1]! + pixels[i + 2]!) / 3;
    if (luma < min) min = luma;
    if (luma > max) max = luma;
  }
  return max - min < 14;
}

function frameHasPaintedContent(
  mgr: InfinityManager,
  frame: FabricObject,
): boolean {
  const meta = frame as InfinityMeta & { infinityFrameBgSrc?: string };
  if (typeof meta.infinityFrameBgSrc === "string" && meta.infinityFrameBgSrc.trim()) {
    return true;
  }
  const fill = frame.fill;
  if (fill && typeof fill === "object") return true;
  const frameId =
    typeof meta.infinityObjectId === "string" ? meta.infinityObjectId.trim() : "";
  if (!frameId) return false;
  return mgr.canvas.getObjects().some((object) => {
    const childId = (object as InfinityMeta).infinityFrameId;
    return typeof childId === "string" && childId.trim() === frameId;
  });
}

/** Load frame photos, decode images, and fonts before a slide snapshot. */
export async function prepareSlideCapture(mgr: InfinityManager): Promise<void> {
  if (typeof document === "undefined") return;
  await applyFrameBackgrounds(mgr.canvas);
  await waitForCanvasImages(mgr.canvas);
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      /* missing faces still paint with fallbacks */
    }
  }
  hydrateFrameClipsOnCanvas(mgr.canvas);
  prepareCanvasObjectsForPaint(mgr.canvas);
  const prevSkipOffscreen = mgr.canvas.skipOffscreen;
  mgr.canvas.skipOffscreen = false;
  try {
    mgr.canvas.renderAll();
  } finally {
    mgr.canvas.skipOffscreen = prevSkipOffscreen;
  }
  await nextPaint();
}

export function captureObjectDataUrl(
  mgr: InfinityManager,
  obj: FabricObject | null,
  format: "png" | "jpeg" = "jpeg",
  quality = 0.86,
): string | null {
  if (!obj || typeof document === "undefined") return null;
  if (isInfinityFrame(obj)) {
    return (
      captureFrameCompositeDataUrl(mgr, obj, format, quality) ??
      mgr.captureSceneRectDataUrl(
        frameSceneRect(obj),
        format,
        quality,
        framePreviewFill(obj),
      )
    );
  }
  return withCanvasCapture(mgr, () => {
    prepareCanvasObjectsForPaint(mgr.canvas);
    const prevSkipOffscreen = mgr.canvas.skipOffscreen;
    mgr.canvas.skipOffscreen = false;
    try {
      return obj.toDataURL({
        format,
        quality,
        multiplier: CAPTURE_MULTIPLIER,
        enableRetinaScaling: false,
      });
    } finally {
      mgr.canvas.skipOffscreen = prevSkipOffscreen;
      mgr.cullViewport(false);
    }
  });
}

export function exportActiveObject(
  mgr: InfinityManager,
  filename = "object.png",
) {
  const dataUrl = mgr.captureSelectionDataUrl("png");
  if (!dataUrl) return;
  mgr.downloadDataUrl(dataUrl, filename);
}

export function exportCanvas(mgr: InfinityManager, filename = "canvas.png") {
  if (typeof document === "undefined") return;
  const active = mgr.canvas.getActiveObject();
  if (active) {
    mgr.exportActiveObject(filename);
    return;
  }
  mgr.downloadDataUrl(
    mgr.canvas.toDataURL({
      format: "png",
      multiplier: 2,
      enableRetinaScaling: true,
    }),
    filename,
  );
}

/** Rasterize the current selection (frame region includes children). */
export function captureSelectionDataUrl(
  mgr: InfinityManager,
  format: "png" | "jpeg" = "png",
  quality = 0.92,
): string | null {
  if (typeof document === "undefined") return null;
  const obj = mgr.canvas.getActiveObject();
  if (!obj) return null;
  return captureObjectDataUrl(mgr, obj, format, quality);
}

export function listFrameRects(mgr: InfinityManager): Array<{
  id: string;
  name: string;
  left: number;
  top: number;
  width: number;
  height: number;
}> {
  const frames: Array<{
    id: string;
    name: string;
    left: number;
    top: number;
    width: number;
    height: number;
  }> = [];
  for (const obj of mgr.canvas.getObjects()) {
    if (!isInfinityFrame(obj)) continue;
    const meta = obj as InfinityMeta;
    const id =
      typeof meta.infinityObjectId === "string" && meta.infinityObjectId
        ? meta.infinityObjectId
        : `frame_${frames.length + 1}`;
    const name =
      typeof meta.name === "string" && meta.name && meta.name !== "frame"
        ? meta.name
        : id;
    const box = frameSceneRect(obj);
    frames.push({
      id,
      name,
      left: box.left,
      top: box.top,
      width: box.width,
      height: box.height,
    });
  }
  return frames.sort((a, b) => {
    const top = a.top - b.top;
    if (Math.abs(top) > 8) return top;
    return a.left - b.left;
  });
}

export function captureFrameDataUrl(
  mgr: InfinityManager,
  rect: {
    left: number;
    top: number;
    width: number;
    height: number;
  } | null,
  format: "png" | "jpeg" = "png",
  quality = 0.92,
): string | null {
  if (!rect) return null;
  return mgr.captureSceneRectDataUrl(rect, format, quality);
}

/**
 * Crop the whole frame in scene coords: fill, clipped children, no editor chrome.
 * Fabric's toDataURL multiplies crop by current zoom, so the viewport is reset.
 */
export function captureSceneRectDataUrl(
  mgr: InfinityManager,
  rect: { left: number; top: number; width: number; height: number },
  format: "png" | "jpeg",
  quality: number,
  fill = "#ffffff",
): string | null {
  if (typeof document === "undefined" || !rect) return null;

  return withCanvasCapture(mgr, () => captureSceneRectNow(mgr, rect, format, quality, fill));
}

function captureSceneRectNow(
  mgr: InfinityManager,
  rect: { left: number; top: number; width: number; height: number },
  format: "png" | "jpeg",
  quality: number,
  fill: string,
): string | null {
  hydrateFrameClipsOnCanvas(mgr.canvas);
  prepareCanvasObjectsForPaint(mgr.canvas);

  const canvas = mgr.canvas;
  const prevVpt = canvas.viewportTransform
    ? ([...canvas.viewportTransform] as [
        number,
        number,
        number,
        number,
        number,
        number,
      ])
    : ([1, 0, 0, 1, 0, 0] as [number, number, number, number, number, number]);
  const prevActive = canvas.getActiveObject();
  const prevSkipOffscreen = canvas.skipOffscreen;
  const frameStrokes: Array<{
    obj: FabricObject;
    stroke: FabricObject["stroke"];
    strokeWidth: number;
  }> = [];

  canvas.discardActiveObject();
  canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
  canvas.skipOffscreen = false;
  for (const obj of canvas.getObjects()) {
    if (!isInfinityFrame(obj)) continue;
    frameStrokes.push({
      obj,
      stroke: obj.stroke,
      strokeWidth: obj.strokeWidth ?? 0,
    });
    obj.set({ stroke: null, strokeWidth: 0 });
    obj.setCoords();
  }

  try {
    canvas.calcViewportBoundaries();
    const snapshot = canvas.toCanvasElement(CAPTURE_MULTIPLIER, {
      left: rect.left,
      top: rect.top,
      width: Math.max(1, rect.width),
      height: Math.max(1, rect.height),
    });
    return flattenDataUrl(snapshot, fill, format, quality);
  } finally {
    for (const row of frameStrokes) {
      row.obj.set({ stroke: row.stroke, strokeWidth: row.strokeWidth });
      row.obj.setCoords();
    }
    canvas.skipOffscreen = prevSkipOffscreen;
    canvas.setViewportTransform(prevVpt);
    if (prevActive) {
      canvas.setActiveObject(prevActive);
    }
    mgr.cullViewport(false);
    canvas.requestRenderAll();
  }
}

function boxesOverlap(
  a: { left: number; top: number; width: number; height: number },
  b: { left: number; top: number; width: number; height: number },
) {
  return (
    a.left < b.left + b.width &&
    a.left + a.width > b.left &&
    a.top < b.top + b.height &&
    a.top + a.height > b.top
  );
}

function childBelongsToFrame(
  child: FabricObject,
  frame: FabricObject,
  frameId: string,
  rect: { left: number; top: number; width: number; height: number },
) {
  if (child === frame || isInfinityFrame(child)) return false;
  const childFrameId = (child as InfinityMeta).infinityFrameId;
  if (typeof childFrameId === "string" && childFrameId.trim()) {
    return Boolean(frameId) && childFrameId.trim() === frameId;
  }
  try {
    return boxesOverlap(objectSceneBox(child), rect);
  } catch {
    return false;
  }
}

function snapshotChild(child: FabricObject): HTMLCanvasElement | null {
  const clip = child.clipPath;
  const absoluteClip = Boolean(
    clip &&
      typeof clip === "object" &&
      "absolutePositioned" in clip &&
      (clip as { absolutePositioned?: boolean }).absolutePositioned,
  );
  const prevCache = child.objectCaching;
  if (absoluteClip) child.clipPath = undefined;
  child.objectCaching = false;
  child.dirty = true;
  try {
    return child.toCanvasElement({
      multiplier: CAPTURE_MULTIPLIER,
      enableRetinaScaling: false,
    });
  } catch {
    return null;
  } finally {
    child.objectCaching = prevCache;
    if (absoluteClip) child.clipPath = clip;
    child.dirty = true;
  }
}

/**
 * Rebuild one frame from its photo fill and children.
 * Live-canvas crops drop type when absolute clip paths meet a resized export canvas.
 */
export function captureFrameCompositeDataUrl(
  mgr: InfinityManager,
  frame: FabricObject | null,
  format: "png" | "jpeg" = "jpeg",
  quality = 0.86,
): string | null {
  if (!frame || !isInfinityFrame(frame) || typeof document === "undefined") {
    return null;
  }

  return withCanvasCapture(mgr, () =>
    captureFrameCompositeNow(mgr, frame, format, quality),
  );
}

function captureFrameCompositeNow(
  mgr: InfinityManager,
  frame: FabricObject,
  format: "png" | "jpeg",
  quality: number,
): string | null {
  hydrateFrameClipsOnCanvas(mgr.canvas);
  prepareCanvasObjectsForPaint(mgr.canvas);
  const canvas = mgr.canvas;
  const prevVpt = canvas.viewportTransform
    ? ([...canvas.viewportTransform] as [
        number,
        number,
        number,
        number,
        number,
        number,
      ])
    : ([1, 0, 0, 1, 0, 0] as [number, number, number, number, number, number]);
  const prevSkipOffscreen = canvas.skipOffscreen;
  canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
  canvas.skipOffscreen = false;

  const prevStroke = frame.stroke;
  const prevStrokeWidth = frame.strokeWidth ?? 0;
  frame.set({ stroke: null, strokeWidth: 0 });
  frame.setCoords();

  try {
    const rect = frameSceneRect(frame);
    const frameId =
      typeof (frame as InfinityMeta).infinityObjectId === "string"
        ? (frame as InfinityMeta).infinityObjectId!.trim()
        : "";
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(rect.width * CAPTURE_MULTIPLIER));
    out.height = Math.max(1, Math.round(rect.height * CAPTURE_MULTIPLIER));
    const ctx = out.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = framePreviewFill(frame);
    ctx.fillRect(0, 0, out.width, out.height);
    try {
      const plate = frame.toCanvasElement({
        multiplier: CAPTURE_MULTIPLIER,
        enableRetinaScaling: false,
      });
      ctx.drawImage(plate, 0, 0, out.width, out.height);
    } catch {
      /* solid fill already painted */
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, out.width, out.height);
    ctx.clip();

    for (const child of canvas.getObjects()) {
      if (!childBelongsToFrame(child, frame, frameId, rect)) continue;
      const wasVisible = child.visible;
      child.visible = true;
      child.setCoords();
      try {
        const bound = objectSceneBox(child);
        const piece = snapshotChild(child);
        if (!piece) continue;
        ctx.drawImage(
          piece,
          (bound.left - rect.left) * CAPTURE_MULTIPLIER,
          (bound.top - rect.top) * CAPTURE_MULTIPLIER,
          Math.max(1, bound.width * CAPTURE_MULTIPLIER),
          Math.max(1, bound.height * CAPTURE_MULTIPLIER),
        );
      } finally {
        child.visible = wasVisible;
        child.setCoords();
      }
    }

    ctx.restore();
    if (canvasLooksFlat(out) && frameHasPaintedContent(mgr, frame)) {
      return null;
    }
    return format === "png"
      ? out.toDataURL("image/png")
      : out.toDataURL("image/jpeg", quality);
  } finally {
    frame.set({ stroke: prevStroke, strokeWidth: prevStrokeWidth });
    frame.setCoords();
    canvas.skipOffscreen = prevSkipOffscreen;
    canvas.setViewportTransform(prevVpt);
    mgr.cullViewport(false);
    canvas.requestRenderAll();
  }
}

export function downloadDataUrl(
  mgr: InfinityManager,
  dataUrl: string,
  filename: string,
) {
  if (typeof document === "undefined") return;
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = filename;
  anchor.click();
}
