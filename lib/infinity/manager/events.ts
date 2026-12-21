import type { FabricObject } from "fabric";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";
import { hydrateFrameClipsOnCanvas } from "@/lib/infinity/frame-clip";
import { assignObjectsToFrames } from "@/lib/infinity/frame-parent";
import { applyObjectCachePolicy } from "@/lib/infinity/object-cache";
import { syncActiveSelectionLock } from "@/lib/infinity/object-lock";
import {
  isMediaObject,
  syncAudioPlayerChrome,
  toggleMediaPlayback,
} from "@/lib/infinity/media-objects";
import type { InfinityContextMenuPayload } from "@/lib/infinity/manager-chrome";
import { readMarqueeBox } from "@/lib/infinity/manager/selection";

export function bindEvents(mgr: InfinityManager) {
    mgr.canvas.on("mouse:down:before", (opt) => {
      const event = opt.e as MouseEvent;
      mgr.additiveSelectionBase =
        event.ctrlKey || event.metaKey ? mgr.canvas.getActiveObjects() : null;
      mgr.selectionOnDown = mgr.canvas.getActiveObjects();
    });
    mgr.canvas.on("object:modified", (opt) => {
      mgr.clearAlignGuides();
      const moved = mgr.canvas.getActiveObjects();
      assignObjectsToFrames(mgr.canvas.getObjects(), moved);
      hydrateFrameClipsOnCanvas(mgr.canvas);
      mgr.frameDrag = null;
      mgr.commit();
      mgr.maybeOfferApplyAcrossSlides(opt.target ?? null);
      mgr.maybeOfferFrameBackground();
    });
    mgr.canvas.on("text:editing:exited", (opt) => {
      mgr.commit();
      mgr.maybeOfferApplyAcrossSlides(opt.target ?? null);
    });
    mgr.canvas.on("path:created", (opt) => {
      const path = (opt as { path?: FabricObject }).path;
      if (path) {
        assignObjectsToFrames(mgr.canvas.getObjects(), [path]);
        hydrateFrameClipsOnCanvas(mgr.canvas);
      }
      mgr.commit();
    });
    mgr.canvas.on("selection:created", () => {
      mgr.normalizeCurrentSelection();
      syncActiveSelectionLock(mgr.canvas.getActiveObject(), mgr.canvas.getActiveObjects());
      mgr.emitSelection();
      mgr.emitApplyOffer(null);
      mgr.maybeOfferFrameBackground();
    });
    mgr.canvas.on("selection:updated", () => {
      mgr.normalizeCurrentSelection();
      syncActiveSelectionLock(mgr.canvas.getActiveObject(), mgr.canvas.getActiveObjects());
      mgr.emitSelection();
      mgr.emitApplyOffer(null);
      mgr.maybeOfferFrameBackground();
    });
    mgr.canvas.on("selection:cleared", () => {
      mgr.emitSelection();
      mgr.emitApplyOffer(null);
      mgr.dismissedFrameBgOffer = null;
      mgr.frameBgOffer = null;
      mgr.emitFrameBgOffer(null);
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
      applyObjectCachePolicy(target);
      mgr.moveFrameChildrenWithFrame(target);
      mgr.applyAlignGuides(target);
    });

    mgr.canvas.on("mouse:up:before", () => {
      mgr.lastMarquee = readMarqueeBox(mgr);
    });

    mgr.canvas.on("mouse:up", () => {
      mgr.clearAlignGuides();
      mgr.frameDrag = null;
      mgr.frameDrags.clear();
      mgr.lastMarquee = null;
      mgr.additiveSelectionBase = null;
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
    el.style.touchAction = "none";
    mgr.canvas.lowerCanvasEl.style.touchAction = "none";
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
