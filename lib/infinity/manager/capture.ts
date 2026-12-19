import {
  FabricObject
} from "fabric";
import {
  isInfinityFrame
} from "@/lib/infinity/frame-chrome";
import {
  clearViewportCull
} from "@/lib/infinity/viewport-cull";
import type {
  InfinityMeta
} from "@/lib/infinity/manager-chrome";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";


export function captureObjectDataUrl(mgr: InfinityManager, obj: FabricObject | null,
    format: "png" | "jpeg" = "jpeg",
    quality = 0.86,): string | null {
    if (!obj || typeof document === "undefined") return null;
    if (isInfinityFrame(obj)) {
      return mgr.captureSceneRectDataUrl(
        {
          left: obj.left ?? 0,
          top: obj.top ?? 0,
          width: Math.max(1, (obj.width ?? 0) * (obj.scaleX ?? 1)),
          height: Math.max(1, (obj.height ?? 0) * (obj.scaleY ?? 1)),
        },
        format,
        quality,
      );
    }
    clearViewportCull(mgr.canvas);
    try {
      return obj.toDataURL({
        format,
        quality,
        multiplier: 2,
        enableRetinaScaling: false,
      });
    } finally {
      mgr.cullViewport(false);
    }
  }


export function exportActiveObject(mgr: InfinityManager, filename = "object.png") {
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
export function captureSelectionDataUrl(mgr: InfinityManager, format: "png" | "jpeg" = "png",
    quality = 0.92,): string | null {
    if (typeof document === "undefined") return null;
    const obj = mgr.canvas.getActiveObject();
    if (!obj) return null;

    if (isInfinityFrame(obj)) {
      return mgr.captureSceneRectDataUrl(
        {
          left: obj.left ?? 0,
          top: obj.top ?? 0,
          width: Math.max(1, (obj.width ?? 0) * (obj.scaleX ?? 1)),
          height: Math.max(1, (obj.height ?? 0) * (obj.scaleY ?? 1)),
        },
        format,
        quality,
      );
    }

    clearViewportCull(mgr.canvas);
    try {
      return obj.toDataURL({
        format,
        quality,
        multiplier: 2,
        enableRetinaScaling: false,
      });
    } finally {
      mgr.cullViewport(false);
    }
  }


export function listFrameRects(mgr: InfinityManager): Array< {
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
      frames.push({
        id,
        name,
        left: obj.left ?? 0,
        top: obj.top ?? 0,
        width: Math.max(1, (obj.width ?? 0) * (obj.scaleX ?? 1)),
        height: Math.max(1, (obj.height ?? 0) * (obj.scaleY ?? 1)),
      });
    }
    return frames;
  }


export function captureFrameDataUrl(mgr: InfinityManager, rect: { left: number; top: number; width: number; height: number } | null,
    format: "png" | "jpeg" = "png",
    quality = 0.92,): string | null {
    if (!rect) return null;
    return mgr.captureSceneRectDataUrl(rect, format, quality);
  }


/**
 * Crop in scene coords. Fabric's toDataURL multiplies crop by current zoom,
 * so we force identity VPT; also un-cull so offscreen children paint.
 */
export function captureSceneRectDataUrl(mgr: InfinityManager, rect: { left: number; top: number; width: number; height: number },
    format: "png" | "jpeg",
    quality: number,): string | null {
    if (typeof document === "undefined" || !rect) return null;

    clearViewportCull(mgr.canvas);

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
      : ([1, 0, 0, 1, 0, 0] as [
          number,
          number,
          number,
          number,
          number,
          number,
        ]);
    const prevActive = canvas.getActiveObject();

    canvas.discardActiveObject();
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);

    try {
      return canvas.toDataURL({
        format,
        quality,
        multiplier: 2,
        enableRetinaScaling: false,
        left: rect.left,
        top: rect.top,
        width: Math.max(1, rect.width),
        height: Math.max(1, rect.height),
      });
    } finally {
      canvas.setViewportTransform(prevVpt);
      if (prevActive) {
        canvas.setActiveObject(prevActive);
      }
      mgr.cullViewport(false);
      canvas.requestRenderAll();
    }
  }


export function downloadDataUrl(mgr: InfinityManager, dataUrl: string, filename: string) {
    if (typeof document === "undefined") return;
    const anchor = document.createElement("a");
    anchor.href = dataUrl;
    anchor.download = filename;
    anchor.click();
  }
