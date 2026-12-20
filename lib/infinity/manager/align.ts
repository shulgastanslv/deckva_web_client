import { ActiveSelection, type FabricObject } from "fabric";
import { snapBoundsToGuides } from "@/lib/infinity/align-guides";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { hydrateFrameClipsOnCanvas } from "@/lib/infinity/frame-clip";
import { translateFrameChildren } from "@/lib/infinity/frame-move";
import { objectSceneBox } from "@/lib/infinity/frame-parent";
import { isObjectInViewportForMath } from "@/lib/infinity/viewport-cull";
import type { InfinityMeta } from "@/lib/infinity/manager-chrome";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";

export function moveFrameChildrenWithFrame(mgr: InfinityManager, target: FabricObject) {
    const selected = new Set(mgr.canvas.getActiveObjects());
    const frames =
      target instanceof ActiveSelection
        ? target.getObjects().filter((obj) => isInfinityFrame(obj))
        : isInfinityFrame(target)
          ? [target]
          : [];
    if (frames.length === 0) {
      mgr.frameDrags.clear();
      mgr.frameDrag = null;
      return;
    }

    for (const frame of frames) {
      const frameId = (frame as InfinityMeta).infinityObjectId;
      if (typeof frameId !== "string" || !frameId) continue;
      const box = objectSceneBox(frame);
      const left = box.left;
      const top = box.top;
      const prev = mgr.frameDrags.get(frameId);
      if (!prev) {
        mgr.frameDrags.set(frameId, { lastLeft: left, lastTop: top });
        continue;
      }
      const dx = left - prev.lastLeft;
      const dy = top - prev.lastTop;
      prev.lastLeft = left;
      prev.lastTop = top;
      if (dx === 0 && dy === 0) continue;
      const children = mgr.canvas.getObjects().filter((obj) => {
        if (selected.has(obj)) return false;
        return (obj as InfinityMeta).infinityFrameId === frameId;
      });
      translateFrameChildren(children, frameId, dx, dy);
    }
    hydrateFrameClipsOnCanvas(mgr.canvas);
    mgr.canvas.requestRenderAll();
  }

export function beginFrameDragFromPointer(mgr: InfinityManager, target: FabricObject | undefined) {
    mgr.frameDrags.clear();
    mgr.frameDrag = null;
    if (!target) return;
    const frames =
      target instanceof ActiveSelection
        ? mgr.canvas.getActiveObjects().filter((obj) => isInfinityFrame(obj))
        : isInfinityFrame(target)
          ? [target]
          : [];
    for (const frame of frames) {
      const frameId = (frame as InfinityMeta).infinityObjectId;
      if (typeof frameId !== "string" || !frameId) continue;
      const box = objectSceneBox(frame);
      mgr.frameDrags.set(frameId, {
        lastLeft: box.left,
        lastTop: box.top,
      });
    }
  }

export function applyAlignGuides(mgr: InfinityManager, target: FabricObject) {
    const moving = target.getBoundingRect();
    const others: Array<{ left: number; top: number; width: number; height: number }> =
      [];
    for (const obj of mgr.canvas.getObjects()) {
      if (obj === target) continue;
      if (target instanceof ActiveSelection && target.getObjects().includes(obj)) {
        continue;
      }
      // Don't pay for offscreen geometry during drag.
      if (!isObjectInViewportForMath(obj)) continue;
      const bound = obj.getBoundingRect();
      others.push({
        left: bound.left,
        top: bound.top,
        width: bound.width,
        height: bound.height,
      });
    }

    const snapped = snapBoundsToGuides(
      {
        left: moving.left,
        top: moving.top,
        width: moving.width,
        height: moving.height,
      },
      others,
    );

    const dx = snapped.left - moving.left;
    const dy = snapped.top - moving.top;
    if (dx !== 0 || dy !== 0) {
      target.set({
        left: (target.left ?? 0) + dx,
        top: (target.top ?? 0) + dy,
      });
      target.setCoords();
    }
    mgr.alignGuides = snapped.guides;
  }

export function clearAlignGuides(mgr: InfinityManager) {
    if (mgr.alignGuides.length === 0) return;
    mgr.alignGuides = [];
    mgr.canvas.requestRenderAll();
  }

export function paintAlignGuides(mgr: InfinityManager, ctx: CanvasRenderingContext2D) {
    if (mgr.alignGuides.length === 0) return;
    const vpt = mgr.canvas.viewportTransform;
    if (!vpt) return;

    const width = mgr.canvas.getWidth();
    const height = mgr.canvas.getHeight();
    ctx.save();
    ctx.strokeStyle = "#F453C4";
    ctx.lineWidth = 1;
    ctx.setLineDash([]);

    for (const guide of mgr.alignGuides) {
      ctx.beginPath();
      if (guide.axis === "x") {
        const x = guide.value * vpt[0] + vpt[4];
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      } else {
        const y = guide.value * vpt[3] + vpt[5];
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
