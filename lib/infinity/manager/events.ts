import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { hydrateFrameClipsOnCanvas } from "@/lib/infinity/frame-clip";
import {
  isMediaObject,
  syncAudioPlayerChrome,
  toggleMediaPlayback,
} from "@/lib/infinity/media-objects";
import type { InfinityContextMenuPayload, InfinityMeta } from "@/lib/infinity/manager-chrome";

export function bindEvents(mgr: InfinityManager) {
    mgr.canvas.on("object:modified", (opt) => {
      mgr.clearAlignGuides();
      const target = opt.target as InfinityMeta | undefined;
      if (isInfinityFrame(target)) {
        hydrateFrameClipsOnCanvas(mgr.canvas);
      }
      mgr.frameDrag = null;
      mgr.commit();
      mgr.maybeOfferApplyAcrossSlides(opt.target ?? null);
    });
    mgr.canvas.on("text:editing:exited", (opt) => {
      mgr.commit();
      mgr.maybeOfferApplyAcrossSlides(opt.target ?? null);
    });
    mgr.canvas.on("path:created", () => mgr.commit());
    mgr.canvas.on("selection:created", () => {
      mgr.normalizeCurrentSelection();
      mgr.emitSelection();
      mgr.emitApplyOffer(null);
    });
    mgr.canvas.on("selection:updated", () => {
      mgr.normalizeCurrentSelection();
      mgr.emitSelection();
      mgr.emitApplyOffer(null);
    });
    mgr.canvas.on("selection:cleared", () => {
      mgr.emitSelection();
      mgr.emitApplyOffer(null);
    });
    mgr.canvas.on("mouse:dblclick", (opt) => {
      const target = opt.target;
      if (!isMediaObject(target)) return;
      if (toggleMediaPlayback(target)) {
        syncAudioPlayerChrome(target);
        mgr.canvas.requestRenderAll();
      }
    });

    // Keep move smooth: enable cache without dirtying via set() every tick.
    // Never cache live video/audio — Fabric would freeze the first frame.
    mgr.canvas.on("object:moving", (opt) => {
      const target = opt.target;
      if (!target) return;
      if (!isMediaObject(target) && !target.objectCaching) {
        target.objectCaching = true;
      }
      mgr.moveFrameChildrenWithFrame(target);
      mgr.applyAlignGuides(target);
    });

    mgr.canvas.on("mouse:up", () => {
      mgr.clearAlignGuides();
      mgr.frameDrag = null;
      mgr.frameDrags.clear();
    });

    mgr.canvas.on("after:render", (opt) => {
      mgr.paintAlignGuides(opt.ctx);
    });

    mgr.canvas.on("mouse:wheel", (opt) => {
      const event = opt.e as WheelEvent;
      event.preventDefault();
      event.stopPropagation();
      // Shift + wheel pans the canvas; plain wheel zooms.
      if (event.shiftKey) {
        const dx = event.deltaX || event.deltaY;
        const dy = event.deltaX ? event.deltaY : 0;
        mgr.panBy(-dx, -dy);
        return;
      }
      mgr.wheelZoomAccum *= event.deltaY > 0 ? 0.92 : 1.08;
      mgr.wheelZoomPoint = { x: event.offsetX, y: event.offsetY };
      if (mgr.wheelZoomRaf != null) return;
      if (typeof requestAnimationFrame === "undefined") {
        const point = mgr.wheelZoomPoint;
        const factor = mgr.wheelZoomAccum;
        mgr.wheelZoomAccum = 1;
        mgr.wheelZoomPoint = null;
        if (point) mgr.setZoom(mgr.viewport.zoom * factor, point);
        return;
      }
      mgr.wheelZoomRaf = requestAnimationFrame(() => {
        mgr.wheelZoomRaf = null;
        const point = mgr.wheelZoomPoint;
        const factor = mgr.wheelZoomAccum;
        mgr.wheelZoomAccum = 1;
        mgr.wheelZoomPoint = null;
        if (!point) return;
        mgr.setZoom(mgr.viewport.zoom * factor, point);
      });
    });

    mgr.canvas.on("mouse:down", (opt) => mgr.onPointerDown(opt));
    mgr.canvas.on("mouse:move", (opt) => mgr.onPointerMove(opt));
    mgr.canvas.on("mouse:up", () => mgr.onPointerUp());

    const el = mgr.canvas.upperCanvasEl;
    el.addEventListener("auxclick", mgr.preventAuxClick);
    el.addEventListener("contextmenu", mgr.preventContextMenu);

    if (typeof window !== "undefined") {
      window.addEventListener("keydown", mgr.onKeyDown);
      window.addEventListener("keyup", mgr.onKeyUp);
      window.addEventListener("blur", mgr.onWindowBlur);
    }
  }

export function preventAuxClick(_mgr: InfinityManager, event: MouseEvent) {
    if (event.button === 1) event.preventDefault();
  }

export function preventContextMenu(mgr: InfinityManager, event: Event) {
    event.preventDefault();
    const e = event as MouseEvent;
    const target = mgr.canvas.findTarget(e);
    if (target) {
      if (mgr.canvas.getActiveObjects().indexOf(target) === -1) {
        mgr.canvas.setActiveObject(target);
        mgr.emitSelection();
      }
    } else {
      mgr.canvas.discardActiveObject();
      mgr.emitSelection();
    }
    const payload: InfinityContextMenuPayload = {
      clientX: e.clientX,
      clientY: e.clientY,
      target: mgr.canvas.getActiveObjects().length > 0 ? "object" : "canvas",
    };
    for (const listener of mgr.contextMenuListeners) listener(payload);
  }

export function onWindowBlur(mgr: InfinityManager) {
    mgr.spacePan = false;
    mgr.shiftPan = false;
    mgr.endPan();
    mgr.syncInteraction();
  }
