import type { Canvas, FabricObject, TPointerEventInfo } from "fabric";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { objectSceneBox, pointInBox } from "@/lib/infinity/frame-parent";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";
import { isObjectLocked } from "@/lib/infinity/object-lock";
import { isShapeTool } from "@/lib/infinity/types";

type CanvasGesture = Canvas & {
  _currentTransform: unknown;
  _groupSelector: {
    x: number;
    y: number;
    deltaX: number;
    deltaY: number;
  } | null;
};

const FRAME_EDGE_PX = 10;

function eventClientPoint(event: Event): { x: number; y: number } {
  if ("clientX" in event && typeof (event as PointerEvent).clientX === "number") {
    const pointer = event as PointerEvent;
    if (!("touches" in event)) {
      return { x: pointer.clientX, y: pointer.clientY };
    }
  }
  const touchEvent = event as TouchEvent;
  const touch = touchEvent.touches?.[0] ?? touchEvent.changedTouches?.[0];
  if (touch) return { x: touch.clientX, y: touch.clientY };
  const mouse = event as MouseEvent;
  return { x: mouse.clientX ?? 0, y: mouse.clientY ?? 0 };
}

function pointerOnFrameEdge(
  frame: FabricObject,
  point: { x: number; y: number },
  zoom: number,
) {
  const box = objectSceneBox(frame);
  const pad = FRAME_EDGE_PX / Math.max(zoom, 0.05);
  if (!pointInBox(point, {
    left: box.left - pad,
    top: box.top - pad,
    width: box.width + pad * 2,
    height: box.height + pad * 2,
  })) {
    return false;
  }
  const inner = {
    left: box.left + pad,
    top: box.top + pad,
    width: Math.max(1, box.width - pad * 2),
    height: Math.max(1, box.height - pad * 2),
  };
  return !pointInBox(point, inner);
}

/**
 * Drag on empty frame fill starts a marquee.
 * Ctrl/Cmd always marquees. Without the modifier, an unselected frame
 * marquees so objects inside can be picked; a selected frame still moves.
 */
export function beginFrameInteriorMarquee(
  mgr: InfinityManager,
  opt: TPointerEventInfo,
) {
  if (mgr.tool !== "select") return;
  const target = opt.target;
  if (!target || !isInfinityFrame(target) || isObjectLocked(target)) return;
  const event = opt.e as MouseEvent;
  const modifier = Boolean(event.ctrlKey || event.metaKey);
  const alreadySelected = mgr.selectionOnDown.includes(target);
  if (!modifier && alreadySelected) return;
  const viewportPoint = mgr.canvas.getViewportPoint(event);
  if (target.findControl(viewportPoint)) return;
  const pointer = mgr.canvas.getScenePoint(event);
  if (pointerOnFrameEdge(target, pointer, mgr.viewport.zoom)) return;

  const canvas = mgr.canvas as CanvasGesture;
  canvas._currentTransform = null;
  canvas._groupSelector = {
    x: pointer.x,
    y: pointer.y,
    deltaX: 0,
    deltaY: 0,
  };
  mgr.frameDrag = null;
  mgr.frameDrags.clear();
}

export function onPointerDown(mgr: InfinityManager, opt: TPointerEventInfo) {
    const event = opt.e as MouseEvent;
    // Middle mouse pans; right-click opens the context menu (see preventContextMenu).
    const hand = mgr.isHandMode() || event.button === 1;
    if (hand) {
      event.preventDefault();
      event.stopPropagation();
      const point = eventClientPoint(opt.e);
      mgr.beginPan(point.x, point.y);
      return;
    }
    if (event.button === 2) return;

    if (mgr.tool === "pen" || mgr.tool === "select" || mgr.tool === "image") {
      mgr.beginFrameDragFromPointer(opt.target ?? undefined);
      mgr.beginFrameInteriorMarquee(opt);
      return;
    }

    const pointer = mgr.canvas.getScenePoint(event);
    if (mgr.tool === "frame") {
      mgr.addFrame(pointer.x, pointer.y);
      mgr.setTool("select");
      return;
    }
    if (mgr.tool === "section") {
      mgr.addSection(pointer.x, pointer.y);
      mgr.setTool("select");
      return;
    }
    if (isShapeTool(mgr.tool)) {
      mgr.addShape(mgr.tool, pointer.x, pointer.y);
      mgr.setTool("select");
      return;
    }
    if (mgr.tool === "text") {
      mgr.addText(pointer.x, pointer.y);
      mgr.setTool("select");
    }
  }

export function onPointerMove(mgr: InfinityManager, opt: TPointerEventInfo) {
    if (!mgr.panning || !mgr.lastPan) return;
    const event = opt.e as MouseEvent;
    event.preventDefault();
    const point = eventClientPoint(opt.e);
    mgr.movePan(point.x, point.y);
  }

export function onPointerUp(mgr: InfinityManager) {
    mgr.endPan();
  }

export function beginPan(mgr: InfinityManager, clientX: number, clientY: number) {
    mgr.panning = true;
    mgr.lastPan = { x: clientX, y: clientY };
    mgr.canvas.defaultCursor = "grabbing";
    mgr.canvas.selection = false;
    mgr.canvas.skipTargetFind = true;
    if (mgr.canvas.getActiveObject()) {
      mgr.canvas.discardActiveObject();
      mgr.canvas.requestRenderAll();
    }
    mgr.bindWindowPanListeners();
  }

export function movePan(mgr: InfinityManager, clientX: number, clientY: number) {
    if (!mgr.lastPan) return;
    const dx = clientX - mgr.lastPan.x;
    const dy = clientY - mgr.lastPan.y;
    mgr.lastPan = { x: clientX, y: clientY };
    if (dx === 0 && dy === 0) return;
    mgr.panBy(dx, dy);
  }

export function endPan(mgr: InfinityManager) {
    if (!mgr.panning) return;
    mgr.panning = false;
    mgr.lastPan = null;
    mgr.unbindWindowPanListeners();
    mgr.syncInteraction();
    mgr.emitViewportNow();
  }

export function onWindowPointerMove(mgr: InfinityManager, event: MouseEvent) {
    if (!mgr.panning) return;
    event.preventDefault();
    const point = eventClientPoint(event);
    mgr.movePan(point.x, point.y);
  }

export function onWindowPointerUp(mgr: InfinityManager) {
    mgr.endPan();
  }

export function bindWindowPanListeners(mgr: InfinityManager) {
    if (mgr.panListenersBound || typeof window === "undefined") return;
    mgr.panListenersBound = true;
    window.addEventListener("pointermove", mgr.onWindowPointerMove, {
      passive: false,
    });
    window.addEventListener("pointerup", mgr.onWindowPointerUp);
    window.addEventListener("pointercancel", mgr.onWindowPointerUp);
  }

export function unbindWindowPanListeners(mgr: InfinityManager) {
    if (!mgr.panListenersBound || typeof window === "undefined") return;
    mgr.panListenersBound = false;
    window.removeEventListener("pointermove", mgr.onWindowPointerMove);
    window.removeEventListener("pointerup", mgr.onWindowPointerUp);
    window.removeEventListener("pointercancel", mgr.onWindowPointerUp);
  }
