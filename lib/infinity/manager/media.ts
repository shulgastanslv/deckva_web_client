import {
  FabricImage
} from "fabric";
import {
  fabricImageToDataUrl,
  isBlobSrc
} from "@/lib/infinity/image-src";
import {
  hydrateFrameClipsOnCanvas
} from "@/lib/infinity/frame-clip";
import { applyObjectCachePolicy } from "@/lib/infinity/object-cache";
import {
  assignObjectToFrame
} from "@/lib/infinity/frame-parent";
import {
  isObjectLocked
} from "@/lib/infinity/object-lock";
import {
  createAudioFabricObject,
  createVideoFabricImage,
  downloadActiveMedia as downloadMediaFile,
  isMediaMuted,
  isMediaObject,
  isMediaPlaying,
  playActiveAudio as playMediaAudio,
  setMediaMuted,
  syncAudioPlayerChrome,
  toggleMediaPlayback,
  type MediaMeta
} from "@/lib/infinity/media-objects";
import type {
  ImageFxState
} from "@/lib/infinity/image-fx";
import {
  applyObjectFx,
  readObjectFx,
  supportsObjectFx,
  type ObjectFxState
} from "@/lib/infinity/object-fx";
import {
  mapLayerToCanvas
} from "@/lib/tools/layer-map";
import type {
  InfinityMeta
} from "@/lib/infinity/manager-chrome";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";


export async function addImageFromUrl(mgr: InfinityManager, url: string, left = 0, top = 0) {
    mgr.silent = true;
    try {
      const img = await FabricImage.fromURL(url, {
        crossOrigin: isBlobSrc(url) || url.startsWith("data:") ? undefined : "anonymous",
      });
      if (isBlobSrc(img.getSrc()) || isBlobSrc(url)) {
        await img.setSrc(await fabricImageToDataUrl(img));
      }
      img.set({ left, top, selectable: true });
      applyObjectCachePolicy(img);
      mgr.canvas.add(img);
      assignObjectToFrame(mgr.canvas.getObjects(), img);
      hydrateFrameClipsOnCanvas(mgr.canvas);
      mgr.canvas.setActiveObject(img);
      mgr.emitSelection();
      mgr.canvas.requestRenderAll();
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
    mgr.maybeOfferFrameBackground();
  }


export async function addVideoFromUrl(mgr: InfinityManager, url: string, left = 0, top = 0) {
    mgr.silent = true;
    try {
      const { prepareCanvasVideo } = await import("@/lib/infinity/prepare-canvas-video");
      const prepared = await prepareCanvasVideo(url);
      const img = await createVideoFabricImage(prepared, left, top);
      mgr.canvas.add(img);
      assignObjectToFrame(mgr.canvas.getObjects(), img);
      hydrateFrameClipsOnCanvas(mgr.canvas);
      mgr.canvas.setActiveObject(img);
      mgr.emitSelection();
      mgr.canvas.requestRenderAll();
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
  }


export async function addAudioFromUrl(mgr: InfinityManager, url: string, left = 0, top = 0, label?: string) {
    mgr.silent = true;
    try {
      const obj = await createAudioFabricObject(url, left, top, label);
      mgr.canvas.add(obj);
      assignObjectToFrame(mgr.canvas.getObjects(), obj);
      hydrateFrameClipsOnCanvas(mgr.canvas);
      mgr.canvas.setActiveObject(obj);
      mgr.emitSelection();
      mgr.canvas.requestRenderAll();
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
  }


export function playActiveAudio(mgr: InfinityManager): boolean {
    return playMediaAudio(mgr.canvas.getActiveObject());
  }


export function toggleActiveMediaPlayback(mgr: InfinityManager): boolean {
    const obj = mgr.canvas.getActiveObject();
    const ok = toggleMediaPlayback(obj);
    if (ok) {
      if (obj) syncAudioPlayerChrome(obj);
      mgr.canvas.requestRenderAll();
    }
    return ok;
  }


export function isActiveMediaPlaying(mgr: InfinityManager): boolean {
    return isMediaPlaying(mgr.canvas.getActiveObject());
  }


export function isActiveMediaMuted(mgr: InfinityManager): boolean {
    return isMediaMuted(mgr.canvas.getActiveObject());
  }


export function setActiveMediaMuted(mgr: InfinityManager, muted: boolean): boolean {
    const ok = setMediaMuted(mgr.canvas.getActiveObject(), muted);
    if (ok) mgr.canvas.requestRenderAll();
    return ok;
  }


export function downloadActiveMedia(mgr: InfinityManager): boolean {
    return downloadMediaFile(mgr.canvas.getActiveObject());
  }


export function getActiveMediaLabel(mgr: InfinityManager): string | null {
    const obj = mgr.canvas.getActiveObject() as MediaMeta | null;
    if (!obj || (obj.infinityMediaKind !== "audio" && obj.infinityMediaKind !== "video")) {
      return null;
    }
    const name = typeof obj.name === "string" ? obj.name.trim() : "";
    return name || (obj.infinityMediaKind === "audio" ? "Audio" : "Video");
  }


/** Rasterize the active image object (for tools upload). */
export function captureActiveImageDataUrl(mgr: InfinityManager): string | null {
    if (typeof document === "undefined") return null;
    const obj = mgr.canvas.getActiveObjects()[0] ?? null;
    if (!obj || (obj.type !== "image" && obj.type !== "Image")) return null;
    if (mgr.canvas.getActiveObjects().length !== 1) return null;
    return obj.toDataURL({
      format: "png",
      multiplier: 1,
      enableRetinaScaling: false,
    });
  }


/**
 * Swap the active image pixels while keeping on-canvas size / position / frame link.
 */
export function getActiveImageFx(mgr: InfinityManager): ImageFxState | null {
    return mgr.getActiveObjectFx();
  }


export function getActiveObjectFx(mgr: InfinityManager): ObjectFxState | null {
    const obj = mgr.canvas.getActiveObjects()[0] ?? null;
    if (!supportsObjectFx(obj)) return null;
    return readObjectFx(obj);
  }


export async function setActiveImageFx(mgr: InfinityManager, partial: Partial<ImageFxState>): Promise<boolean> {
    return mgr.setActiveObjectFx(partial);
  }


export async function setActiveObjectFx(mgr: InfinityManager, partial: Partial<ObjectFxState>): Promise<boolean> {
    const targets = mgr.canvas.getActiveObjects().filter(
      (obj) => supportsObjectFx(obj) && !isObjectLocked(obj),
    );
    if (targets.length === 0) return false;
    mgr.silent = true;
    try {
      for (const obj of targets) await applyObjectFx(obj, partial);
      mgr.canvas.requestRenderAll();
    } finally {
      mgr.silent = false;
    }
    mgr.scheduleCommit();
    if (targets.length === 1) mgr.maybeOfferApplyAcrossSlides(targets[0]);
    return true;
  }


export async function replaceActiveImageFromUrl(mgr: InfinityManager, url: string,
    options?: { fit?: "stretch" | "cover" },): Promise<boolean> {
    const obj = mgr.canvas.getActiveObject() as InfinityMeta | null;
    if (!obj || (obj.type !== "image" && obj.type !== "Image")) return false;
    if (isMediaObject(obj)) return false;
    if (isObjectLocked(obj)) return false;

    const left = obj.left ?? 0;
    const top = obj.top ?? 0;
    const displayW = Math.max(1, (obj.width ?? 1) * (obj.scaleX ?? 1));
    const displayH = Math.max(1, (obj.height ?? 1) * (obj.scaleY ?? 1));
    const index = mgr.canvas.getObjects().indexOf(obj);
    const frameId = obj.infinityFrameId;
    const objectId = obj.infinityObjectId;
    const name = obj.name;
    const angle = obj.angle ?? 0;
    const opacity = obj.opacity ?? 1;
    const flipX = Boolean(obj.flipX);
    const flipY = Boolean(obj.flipY);
    const originX = obj.originX;
    const originY = obj.originY;
    const visible = obj.visible !== false;
    const layerRole = obj.infinityLayerRole;
    const targetW = obj.infinityTargetWidth;
    const targetH = obj.infinityTargetHeight;
    const fitMode = obj.infinityFitMode;
    const fx = readObjectFx(obj);
    const clipPath = obj.clipPath;
    const fit = options?.fit ?? "cover";

    mgr.silent = true;
    try {
      const img = await FabricImage.fromURL(url, { crossOrigin: "anonymous" });
      const nativeW = Math.max(1, img.width ?? 1);
      const nativeH = Math.max(1, img.height ?? 1);
      if (fit === "cover") {
        const scale = Math.max(displayW / nativeW, displayH / nativeH);
        const cropW = displayW / scale;
        const cropH = displayH / scale;
        img.set({
          left,
          top,
          angle,
          opacity,
          flipX,
          flipY,
          originX,
          originY,
          visible,
          scaleX: scale,
          scaleY: scale,
          width: cropW,
          height: cropH,
          cropX: Math.max(0, (nativeW - cropW) / 2),
          cropY: Math.max(0, (nativeH - cropH) / 2),
          selectable: true,
          name,
        });
      } else {
        img.set({
          left,
          top,
          angle,
          opacity,
          flipX,
          flipY,
          originX,
          originY,
          visible,
          scaleX: displayW / nativeW,
          scaleY: displayH / nativeH,
          selectable: true,
          name,
        });
      }
      const meta = img as InfinityMeta;
      if (typeof frameId === "string" && frameId) meta.infinityFrameId = frameId;
      if (typeof objectId === "string" && objectId) {
        meta.infinityObjectId = objectId;
      }
      if (typeof layerRole === "string" && layerRole) {
        meta.infinityLayerRole = layerRole;
      }
      if (typeof targetW === "number") meta.infinityTargetWidth = targetW;
      if (typeof targetH === "number") meta.infinityTargetHeight = targetH;
      else {
        meta.infinityTargetWidth = displayW;
        meta.infinityTargetHeight = displayH;
      }
      if (typeof fitMode === "string" && fitMode) meta.infinityFitMode = fitMode;
      else meta.infinityFitMode = fit === "cover" ? "cover" : "contain";
      if (clipPath) img.clipPath = clipPath;

      mgr.canvas.remove(obj);
      if (index >= 0) mgr.canvas.insertAt(index, img);
      else mgr.canvas.add(img);
      await applyObjectFx(img, fx);
      mgr.canvas.setActiveObject(img);
      hydrateFrameClipsOnCanvas(mgr.canvas);
      mgr.emitSelection();
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
    mgr.maybeOfferApplyAcrossSlides(mgr.canvas.getActiveObject());
    return true;
  }


/**
 * Replace the active image with magic-layer cutouts, mapped into its bounds.
 */
export async function replaceActiveImageWithLayers(mgr: InfinityManager, input: {
    sourceWidth: number;
    sourceHeight: number;
    layers: Array<{
      name: string;
      left: number;
      top: number;
      width: number;
      height: number;
      dataUrl: string;
    }>;
  }): Promise<boolean> {
    const obj = mgr.canvas.getActiveObject() as InfinityMeta | null;
    if (!obj || (obj.type !== "image" && obj.type !== "Image")) return false;
    if (input.layers.length === 0) return false;

    const target = {
      left: obj.left ?? 0,
      top: obj.top ?? 0,
      width: Math.max(1, (obj.width ?? 1) * (obj.scaleX ?? 1)),
      height: Math.max(1, (obj.height ?? 1) * (obj.scaleY ?? 1)),
    };
    const index = mgr.canvas.getObjects().indexOf(obj);
    const frameId = obj.infinityFrameId;

    mgr.silent = true;
    try {
      const created: FabricImage[] = [];
      for (const layer of input.layers) {
        const box = mapLayerToCanvas(
          {
            left: layer.left,
            top: layer.top,
            width: layer.width,
            height: layer.height,
          },
          {
            width: input.sourceWidth,
            height: input.sourceHeight,
          },
          target,
        );
        const img = await FabricImage.fromURL(layer.dataUrl, {
          crossOrigin: "anonymous",
        });
        const nativeW = Math.max(1, img.width ?? 1);
        const nativeH = Math.max(1, img.height ?? 1);
        img.set({
          left: box.left,
          top: box.top,
          scaleX: box.width / nativeW,
          scaleY: box.height / nativeH,
          selectable: true,
          name: layer.name,
        });
        const meta = img as InfinityMeta;
        if (typeof frameId === "string" && frameId) {
          meta.infinityFrameId = frameId;
        }
        created.push(img);
      }

      mgr.canvas.remove(obj);
      let insertAt = index >= 0 ? index : mgr.canvas.getObjects().length;
      for (const img of created) {
        mgr.canvas.insertAt(insertAt, img);
        insertAt += 1;
      }
      const last = created[created.length - 1];
      if (last) mgr.canvas.setActiveObject(last);
      mgr.emitSelection();
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
    mgr.maybeOfferApplyAcrossSlides(mgr.canvas.getActiveObject());
    return true;
  }
