import type { TPointerEventInfo } from "fabric";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";
import { isShapeTool } from "@/lib/infinity/types";

export function onPointerDown(mgr: InfinityManager, opt: TPointerEventInfo) {
    const event = opt.e as MouseEvent;
    // Middle mouse pans; right-click opens the context menu (see preventContextMenu).
    const hand = mgr.isHandMode() || event.button === 1;
    if (hand) {
      event.preventDefault();
      event.stopPropagation();
      mgr.beginPan(event.clientX, event.clientY);
      return;
    }
    if (event.button === 2) return;

    if (mgr.tool === "pen" || mgr.tool === "select" || mgr.tool === "image") {
      mgr.beginFrameDragFromPointer(opt.target ?? undefined);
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
    mgr.movePan(event.clientX, event.clientY);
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
    mgr.movePan(event.clientX, event.clientY);
  }

export function onWindowPointerUp(mgr: InfinityManager) {
    mgr.endPan();
  }

export function bindWindowPanListeners(mgr: InfinityManager) {
    if (mgr.panListenersBound || typeof window === "undefined") return;
    mgr.panListenersBound = true;
    window.addEventListener("pointermove", mgr.onWindowPointerMove);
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
