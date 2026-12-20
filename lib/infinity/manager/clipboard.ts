import {
  ActiveSelection,
  FabricObject
} from "fabric";
import {
  expandSelectionMembers
} from "@/lib/infinity/frame-selection";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";
import { assignObjectsToFrames } from "@/lib/infinity/frame-parent";
import { hydrateFrameClipsOnCanvas } from "@/lib/infinity/frame-clip";
import { withCanvasBatch, withCanvasBatchAsync } from "@/lib/infinity/canvas-batch";
import { applyObjectCachePolicy } from "@/lib/infinity/object-cache";


export async function duplicateSelection(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return;

    mgr.silent = true;
    try {
      await withCanvasBatchAsync(mgr.canvas, async () => {
        mgr.canvas.discardActiveObject();
        const clones = [];
        for (const obj of active) {
          const cloned = await obj.clone();
          cloned.set({
            left: (cloned.left ?? 0) + 24,
            top: (cloned.top ?? 0) + 24,
            evented: true,
          });
          applyObjectCachePolicy(cloned);
          mgr.canvas.add(cloned);
          clones.push(cloned);
        }
        assignObjectsToFrames(mgr.canvas.getObjects(), clones);
        hydrateFrameClipsOnCanvas(mgr.canvas);
        if (clones.length === 1) {
          mgr.canvas.setActiveObject(clones[0]!);
        } else if (clones.length > 1) {
          const selection = new ActiveSelection(clones, { canvas: mgr.canvas });
          mgr.canvas.setActiveObject(selection);
        }
        mgr.emitSelection();
      });
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
  }


export async function copySelection(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return;
    const clones: FabricObject[] = [];
    for (const obj of active) {
      clones.push(await obj.clone());
    }
    mgr.clipboard = clones;
  }


export async function cutSelection(mgr: InfinityManager) {
    await mgr.copySelection();
    mgr.deleteSelection();
  }


export async function pasteClipboard(mgr: InfinityManager, offset = 24) {
    if (mgr.clipboard.length === 0) return;
    mgr.silent = true;
    try {
      await withCanvasBatchAsync(mgr.canvas, async () => {
        mgr.canvas.discardActiveObject();
        const placed: FabricObject[] = [];
        for (const obj of mgr.clipboard) {
          const cloned = await obj.clone();
          cloned.set({
            left: (cloned.left ?? 0) + offset,
            top: (cloned.top ?? 0) + offset,
            evented: true,
            selectable: true,
          });
          applyObjectCachePolicy(cloned);
          mgr.canvas.add(cloned);
          placed.push(cloned);
        }
        assignObjectsToFrames(mgr.canvas.getObjects(), placed);
        hydrateFrameClipsOnCanvas(mgr.canvas);
        // Refresh clipboard so repeated paste keeps stepping.
        mgr.clipboard = [];
        for (const obj of placed) {
          mgr.clipboard.push(await obj.clone());
        }
        if (placed.length === 1) {
          mgr.canvas.setActiveObject(placed[0]!);
        } else if (placed.length > 1) {
          const selection = new ActiveSelection(placed, { canvas: mgr.canvas });
          mgr.canvas.setActiveObject(selection);
        }
        mgr.emitSelection();
      });
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
  }


export function hasClipboard(mgr: InfinityManager) {
    return mgr.clipboard.length > 0;
  }


export function bringSelectionForward(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return;
    withCanvasBatch(mgr.canvas, () => {
      for (const obj of active) mgr.canvas.bringObjectForward(obj);
    });
    mgr.commit();
  }


export function sendSelectionBackward(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return;
    withCanvasBatch(mgr.canvas, () => {
      for (const obj of active) mgr.canvas.sendObjectBackwards(obj);
    });
    mgr.commit();
  }


export function bringSelectionToFront(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return;
    withCanvasBatch(mgr.canvas, () => {
      for (const obj of active) mgr.canvas.bringObjectToFront(obj);
    });
    mgr.commit();
  }


export function sendSelectionToBack(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return;
    withCanvasBatch(mgr.canvas, () => {
      for (const obj of active) mgr.canvas.sendObjectToBack(obj);
    });
    mgr.commit();
  }


export function toggleSelectionVisibility(mgr: InfinityManager): boolean | null {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return null;
    const next = !active.every((obj) => obj.visible !== false);
    for (const obj of active) obj.set("visible", next);
    mgr.canvas.requestRenderAll();
    mgr.commit();
    mgr.emitSelection();
    return next;
  }


export function isSelectionVisible(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return true;
    return active.every((obj) => obj.visible !== false);
  }


export function deleteSelection(mgr: InfinityManager) {
    const active = mgr.canvas.getActiveObjects();
    if (active.length === 0) return;
    const removing = expandSelectionMembers(active, mgr.canvas.getObjects());
    mgr.silent = true;
    try {
      withCanvasBatch(mgr.canvas, () => {
        mgr.canvas.discardActiveObject();
        for (const obj of removing) mgr.canvas.remove(obj);
        mgr.emitSelection();
      });
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
  }
