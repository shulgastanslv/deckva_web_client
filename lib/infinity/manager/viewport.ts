import {
  Point
} from "fabric";
import {
  cullOffscreenObjects
} from "@/lib/infinity/viewport-cull";
import {
  DEFAULT_ZOOM,
  isShapeTool
} from "@/lib/infinity/types";
import {
  clampZoom
} from "@/lib/infinity/manager-chrome";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";


export function resize(mgr: InfinityManager, width: number, height: number) {
    if (mgr.disposed) return;
    const nextW = Math.max(1, Math.round(width));
    const nextH = Math.max(1, Math.round(height));
    if (mgr.canvas.getWidth() === nextW && mgr.canvas.getHeight() === nextH) {
      return;
    }
    mgr.canvas.setDimensions({ width: nextW, height: nextH });
    mgr.canvas.calcOffset();
    mgr.canvas.calcViewportBoundaries();
    mgr.cullViewport(false);
    mgr.canvas.requestRenderAll();
  }


export function setZoom(mgr: InfinityManager, zoom: number, center?: { x: number; y: number }) {
    const next = clampZoom(zoom);
    const point = center ?? {
      x: (mgr.canvas.width ?? 0) / 2,
      y: (mgr.canvas.height ?? 0) / 2,
    };
    mgr.canvas.zoomToPoint(new Point(point.x, point.y), next);
    mgr.syncViewportFromCanvas();
    mgr.canvas.requestRenderAll();
    mgr.scheduleViewportEmit();
  }


export function zoomBy(mgr: InfinityManager, factor: number, center?: { x: number; y: number }) {
    mgr.setZoom(mgr.viewport.zoom * factor, center);
  }


export function zoomToFit(mgr: InfinityManager, padding = 64) {
    zoomToObjects(mgr, mgr.canvas.getObjects(), padding);
  }

/** Frame a scene rect that is not a Fabric object yet (generation skeletons). */
export function fitSceneRect(
  mgr: InfinityManager,
  box: { left: number; top: number; width: number; height: number },
  padding = 64,
) {
  const canvasW = mgr.canvas.getWidth() || 1;
  const canvasH = mgr.canvas.getHeight() || 1;
  const worldW = Math.max(1, box.width);
  const worldH = Math.max(1, box.height);
  const zoom = clampZoom(
    Math.min(
      (canvasW - padding * 2) / worldW,
      (canvasH - padding * 2) / worldH,
    ),
  );
  const panX = (canvasW - worldW * zoom) / 2 - box.left * zoom;
  const panY = (canvasH - worldH * zoom) / 2 - box.top * zoom;
  mgr.viewport = { zoom, panX, panY };
  mgr.applyViewport();
}

export function zoomToObjects(
  mgr: InfinityManager,
  objects: ReturnType<InfinityManager["canvas"]["getObjects"]>,
  padding = 64,
) {
    const canvasW = mgr.canvas.getWidth() || 1;
    const canvasH = mgr.canvas.getHeight() || 1;

    if (objects.length === 0) {
      mgr.viewport = { zoom: DEFAULT_ZOOM, panX: 0, panY: 0 };
      mgr.applyViewport();
      return;
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const obj of objects) {
      const bound = obj.getBoundingRect();
      minX = Math.min(minX, bound.left);
      minY = Math.min(minY, bound.top);
      maxX = Math.max(maxX, bound.left + bound.width);
      maxY = Math.max(maxY, bound.top + bound.height);
    }

    const worldW = Math.max(1, maxX - minX);
    const worldH = Math.max(1, maxY - minY);
    const zoom = clampZoom(
      Math.min(
        (canvasW - padding * 2) / worldW,
        (canvasH - padding * 2) / worldH,
      ),
    );
    const panX = (canvasW - worldW * zoom) / 2 - minX * zoom;
    const panY = (canvasH - worldH * zoom) / 2 - minY * zoom;
    mgr.viewport = { zoom, panX, panY };
    mgr.applyViewport();
  }


export function panBy(mgr: InfinityManager, dx: number, dy: number) {
    mgr.canvas.relativePan(new Point(dx, dy));
    mgr.syncViewportFromCanvas();
    // Keep cull in sync while panning so newly visible frames appear.
    mgr.cullViewport(true);
    // During drag-pan keep React out of the loop — flush on pointer up.
    if (!mgr.panning) mgr.scheduleViewportEmit();
  }


export function applyViewport(mgr: InfinityManager) {
    const vpt = mgr.canvas.viewportTransform;
    if (!vpt) return;
    vpt[0] = mgr.viewport.zoom;
    vpt[3] = mgr.viewport.zoom;
    vpt[4] = mgr.viewport.panX;
    vpt[5] = mgr.viewport.panY;
    mgr.canvas.setViewportTransform(vpt);
    mgr.canvas.calcViewportBoundaries();
    mgr.cullViewport(false);
    mgr.canvas.requestRenderAll();
    mgr.emitViewportNow();
  }


export function syncViewportFromCanvas(mgr: InfinityManager) {
    const vpt = mgr.canvas.viewportTransform;
    mgr.viewport = {
      zoom: vpt?.[0] ?? mgr.viewport.zoom,
      panX: vpt?.[4] ?? 0,
      panY: vpt?.[5] ?? 0,
    };
  }


export function scheduleViewportEmit(mgr: InfinityManager) {
    if (typeof requestAnimationFrame === "undefined") {
      mgr.emitViewportNow();
      return;
    }
    if (mgr.viewportEmitRaf != null) return;
    mgr.viewportEmitRaf = requestAnimationFrame(() => {
      mgr.viewportEmitRaf = null;
      mgr.emitViewportNow();
    });
  }


export function emitViewportNow(mgr: InfinityManager) {
    mgr.cullViewport(true);
    for (const listener of mgr.viewportListeners) {
      listener({ ...mgr.viewport });
    }
  }


/** Skip paint/hit-test for objects outside the editor viewport. */
export function cullViewport(mgr: InfinityManager, requestRender: boolean) {
    if (mgr.disposed) return;
    const changed = cullOffscreenObjects(mgr.canvas);
    if (changed > 0 && requestRender) {
      mgr.canvas.requestRenderAll();
    }
  }


export function emitSelection(mgr: InfinityManager) {
    const kind = mgr.getSelectionKind();
    for (const listener of mgr.selectionListeners) listener(kind);
  }


export function isHandMode(mgr: InfinityManager) {
    return mgr.tool === "hand" || mgr.spacePan || mgr.shiftPan;
  }


export function syncInteraction(mgr: InfinityManager) {
    const hand = mgr.isHandMode();
    const drawing = mgr.tool === "pen" && !hand;
    const placing =
      !hand &&
      !drawing &&
      (mgr.tool === "frame" ||
        mgr.tool === "section" ||
        mgr.tool === "text" ||
        isShapeTool(mgr.tool));

    mgr.canvas.isDrawingMode = drawing;
    mgr.canvas.selection = !hand && !drawing && mgr.tool === "select";
    mgr.canvas.skipTargetFind = hand || drawing || placing;
    mgr.canvas.defaultCursor = hand
      ? "grab"
      : drawing || placing
        ? "crosshair"
        : "default";
    mgr.canvas.hoverCursor = hand ? "grab" : "move";

    if (drawing) {
      const brush = mgr.canvas.freeDrawingBrush;
      if (brush) {
        brush.color = mgr.brush.color;
        brush.width = mgr.brush.width;
      }
    }
  }
