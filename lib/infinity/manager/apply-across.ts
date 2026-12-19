import {
  FabricObject
} from "fabric";
import {
  frameIdOf,
  matchingObjectsAcrossSlides,
  shouldCopyTextAcrossSlides,
  slideRoleKey,
  type SlideObjectMeta
} from "@/lib/infinity/apply-across-slides";
import {
  isInfinityFrame
} from "@/lib/infinity/frame-chrome";
import {
  applyFrameBackground,
  clearFrameBackgroundImage,
  type FrameBgMeta
} from "@/lib/infinity/frame-bg";
import {
  hydrateFrameClipsOnCanvas
} from "@/lib/infinity/frame-clip";
import {
  remeasureTextObjects
} from "@/lib/infinity/remeasure-text";
import type {
  InfinityMeta
} from "@/lib/infinity/manager-chrome";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";


export function emitApplyOffer(mgr: InfinityManager, role: string | null) {
    const payload = role ? { role } : null;
    for (const listener of mgr.applyOfferListeners) listener(payload);
  }


export function findSlideFrame(mgr: InfinityManager, frameId: string): FabricObject | null {
    return (
      mgr.canvas.getObjects().find((obj) => {
        if (!isInfinityFrame(obj)) return false;
        return (obj as InfinityMeta).infinityObjectId === frameId;
      }) ?? null
    );
  }


export function canApplyActiveAcrossSlides(mgr: InfinityManager): boolean {
    const obj = mgr.canvas.getActiveObject();
    if (!obj || !slideRoleKey(obj)) return false;
    const frames = mgr.canvas.getObjects().filter(isInfinityFrame);
    if (frames.length < 2) return false;
    return matchingObjectsAcrossSlides(mgr.canvas.getObjects(), obj).length > 0;
  }


export function maybeOfferApplyAcrossSlides(mgr: InfinityManager, target?: FabricObject | null) {
    if (mgr.silent || mgr.disposed) return;
    const obj = target ?? mgr.canvas.getActiveObject();
    const role = slideRoleKey(obj);
    if (!obj || !role) {
      mgr.emitApplyOffer(null);
      return;
    }
    const frames = mgr.canvas.getObjects().filter(isInfinityFrame);
    if (frames.length < 2) {
      mgr.emitApplyOffer(null);
      return;
    }
    const siblings = matchingObjectsAcrossSlides(mgr.canvas.getObjects(), obj);
    mgr.emitApplyOffer(siblings.length > 0 ? role : null);
  }


/** Copy the active slide object (style / shared text) onto matching objects on other frames. */
export async function applyActiveAcrossSlides(mgr: InfinityManager): Promise<number> {
    const obj = mgr.canvas.getActiveObject() as SlideObjectMeta | null;
    const role = slideRoleKey(obj);
    if (!obj || !role) return 0;
    const siblings = matchingObjectsAcrossSlides(mgr.canvas.getObjects(), obj);
    if (siblings.length === 0) return 0;

    if (role === "frame" && isInfinityFrame(obj)) {
      const source = obj as FrameBgMeta;
      const bgJobs: Promise<void>[] = [];
      for (const frame of siblings) {
        const dest = frame as FrameBgMeta;
        dest.set({
          width: obj.width,
          height: obj.height,
          scaleX: 1,
          scaleY: 1,
          fill: obj.fill,
          stroke: obj.stroke,
          strokeWidth: obj.strokeWidth,
        });
        if (typeof source.infinityFrameBgColor === "string") {
          dest.infinityFrameBgColor = source.infinityFrameBgColor;
        }
        if (typeof source.infinityFrameBgSrc === "string" && source.infinityFrameBgSrc) {
          dest.infinityFrameBgSrc = source.infinityFrameBgSrc;
          const fx = (source as FrameBgMeta & { infinityImageFx?: unknown })
            .infinityImageFx;
          if (fx) {
            (dest as FrameBgMeta & { infinityImageFx?: unknown }).infinityImageFx =
              fx;
          }
          bgJobs.push(applyFrameBackground(dest));
        } else {
          clearFrameBackgroundImage(dest);
        }
      }
      if (bgJobs.length > 0) await Promise.all(bgJobs);
      hydrateFrameClipsOnCanvas(mgr.canvas);
      mgr.canvas.requestRenderAll();
      mgr.commit();
      mgr.emitApplyOffer(null);
      return siblings.length;
    }

    const sourceFrameId = frameIdOf(obj);
    if (!sourceFrameId) return 0;
    const sourceFrame = mgr.findSlideFrame(sourceFrameId);
    if (!sourceFrame) return 0;
    const relLeft = (obj.left ?? 0) - (sourceFrame.left ?? 0);
    const relTop = (obj.top ?? 0) - (sourceFrame.top ?? 0);
    const copyText = shouldCopyTextAcrossSlides(role);
    const isText =
      obj.type === "textbox" || obj.type === "i-text" || obj.type === "text";
    const sourceText = obj as SlideObjectMeta & {
      fontFamily?: string;
      fontWeight?: string | number;
      fontSize?: number;
      textAlign?: string;
      lineHeight?: number;
      charSpacing?: number;
      underline?: boolean;
      linethrough?: boolean;
      rx?: number;
      ry?: number;
    };
    const updated: FabricObject[] = [];

    for (const item of siblings) {
      const destFrameId = frameIdOf(item);
      if (!destFrameId) continue;
      const destFrame = mgr.findSlideFrame(destFrameId);
      if (!destFrame) continue;
      const dest = item as SlideObjectMeta;
      const patch: Record<string, unknown> = {
        left: (destFrame.left ?? 0) + relLeft,
        top: (destFrame.top ?? 0) + relTop,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
        angle: obj.angle,
        opacity: obj.opacity,
        fill: obj.fill,
        stroke: obj.stroke,
        strokeWidth: obj.strokeWidth,
      };
      if (typeof obj.width === "number") patch.width = obj.width;
      if (typeof obj.height === "number") patch.height = obj.height;
      if (typeof sourceText.rx === "number") patch.rx = sourceText.rx;
      if (typeof sourceText.ry === "number") patch.ry = sourceText.ry;
      if (isText) {
        if (sourceText.fontFamily != null) patch.fontFamily = sourceText.fontFamily;
        if (sourceText.fontWeight != null) patch.fontWeight = sourceText.fontWeight;
        if (sourceText.fontSize != null) patch.fontSize = sourceText.fontSize;
        if (sourceText.textAlign != null) patch.textAlign = sourceText.textAlign;
        if (sourceText.lineHeight != null) patch.lineHeight = sourceText.lineHeight;
        if (sourceText.charSpacing != null) {
          patch.charSpacing = sourceText.charSpacing;
        }
        if (sourceText.underline != null) patch.underline = sourceText.underline;
        if (sourceText.linethrough != null) {
          patch.linethrough = sourceText.linethrough;
        }
        if (copyText && typeof obj.text === "string") patch.text = obj.text;
      }
      dest.set(patch);
      dest.setCoords();
      updated.push(dest);
    }

    if (updated.length > 0) {
      remeasureTextObjects(
        updated.filter(
          (item) =>
            item.type === "textbox" ||
            item.type === "i-text" ||
            item.type === "text",
        ),
      );
    }
    hydrateFrameClipsOnCanvas(mgr.canvas);
    mgr.canvas.requestRenderAll();
    mgr.commit();
    mgr.emitApplyOffer(null);
    return updated.length;
  }
