import {
  hydrateFrameChrome
} from "@/lib/infinity/frame-chrome";
import {
  hydrateLineControls
} from "@/lib/infinity/line-controls";
import {
  hydrateObjectLocks
} from "@/lib/infinity/object-lock";
import { applyObjectCachePolicyOnCanvas } from "@/lib/infinity/object-cache";
import {
  hydrateFrameMembership
} from "@/lib/infinity/frame-parent";
import {
  hydrateFrameClipsOnCanvas
} from "@/lib/infinity/frame-clip";
import {
  documentFromCanvas,
  loadDocumentOntoCanvas,
  paintCanvasNow,
  prepareCanvasObjectsForPaint
} from "@/lib/infinity/serialize";
import {
  clearViewportCull
} from "@/lib/infinity/viewport-cull";
import type {
  GenerationHistoryItem,
  InfinityDocument
} from "@/lib/infinity/types";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";


export function setGenerationHistory(mgr: InfinityManager, items: GenerationHistoryItem[]) {
    mgr.generationHistory = [...items];
  }


export function getGenerationHistory(mgr: InfinityManager) {
    return [...mgr.generationHistory];
  }


function enqueueCanvasLoad(
  mgr: InfinityManager,
  task: () => Promise<void>,
): Promise<void> {
  const next = mgr.loadQueue.then(task, task);
  mgr.loadQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

async function loadDocumentNow(mgr: InfinityManager, doc: InfinityDocument) {
    if (mgr.disposed) return;
    const epoch = ++mgr.loadEpoch;
    mgr.silent = true;
    try {
      mgr.generationHistory = [...(doc.generationHistory ?? [])];
      if (doc.viewport) {
        mgr.viewport = { ...doc.viewport };
        mgr.applyViewport();
      }
      await loadDocumentOntoCanvas(mgr.canvas, doc);
      if (mgr.disposed || epoch !== mgr.loadEpoch) return;
      hydrateLineControls(mgr.canvas.getObjects());
      hydrateFrameChrome(mgr.canvas.getObjects());
      hydrateFrameMembership(mgr.canvas);
      hydrateFrameClipsOnCanvas(mgr.canvas);
      hydrateObjectLocks(mgr.canvas.getObjects());
      applyObjectCachePolicyOnCanvas(mgr.canvas.getObjects());
      mgr.applyViewport();
      mgr.history.reset(mgr.snapshot());
      mgr.emitSelection();
      prepareCanvasObjectsForPaint(mgr.canvas);
      paintCanvasNow(mgr.canvas);
    } finally {
      if (epoch === mgr.loadEpoch) mgr.silent = false;
    }
  }

export async function loadDocument(mgr: InfinityManager, doc: InfinityDocument) {
  return enqueueCanvasLoad(mgr, () => loadDocumentNow(mgr, doc));
}


export function snapshot(mgr: InfinityManager): InfinityDocument {
    // Cull flags must not persist into history / disk.
    clearViewportCull(mgr.canvas);
    const doc = documentFromCanvas(
      mgr.canvas,
      mgr.viewport,
      mgr.generationHistory,
    );
    mgr.cullViewport(false);
    return doc;
  }


export function commit(mgr: InfinityManager) {
    if (mgr.silent || mgr.disposed) return;
    if (mgr.commitTimer != null) {
      clearTimeout(mgr.commitTimer);
      mgr.commitTimer = null;
    }
    const doc = mgr.snapshot();
    mgr.history.push(doc);
    for (const listener of mgr.changeListeners) listener(doc);
  }


/** Debounce full toJSON while dragging color / font sliders. */
export function scheduleCommit(mgr: InfinityManager, delayMs = 120) {
    if (mgr.silent || mgr.disposed) return;
    if (mgr.commitTimer != null) clearTimeout(mgr.commitTimer);
    mgr.commitTimer = setTimeout(() => {
      mgr.commitTimer = null;
      mgr.commit();
    }, delayMs);
  }


export async function runSilent(mgr: InfinityManager, fn: () => void | Promise<void>) {
    mgr.silent = true;
    try {
      await fn();
    } finally {
      mgr.silent = false;
    }
    mgr.commit();
  }


export function undo(mgr: InfinityManager) {
    const prev = mgr.history.undo();
    if (!prev) return;
    void mgr.restore(prev);
  }


export function redo(mgr: InfinityManager) {
    const next = mgr.history.redo();
    if (!next) return;
    void mgr.restore(next);
  }


export function canUndo(mgr: InfinityManager) {
    return mgr.history.canUndo;
  }


export function canRedo(mgr: InfinityManager) {
    return mgr.history.canRedo;
  }


export function listLocalHistory(mgr: InfinityManager) {
    return mgr.history.list();
  }


export function restoreLocalHistory(mgr: InfinityManager, index: number) {
    const next = mgr.history.jumpTo(index);
    if (!next) return false;
    void mgr.restore(next);
    return true;
  }


async function restoreNow(mgr: InfinityManager, doc: InfinityDocument) {
    if (mgr.disposed) return;
    mgr.silent = true;
    try {
      mgr.generationHistory = [...(doc.generationHistory ?? [])];
      if (doc.viewport) {
        mgr.viewport = { ...doc.viewport };
        mgr.applyViewport();
      }
      await loadDocumentOntoCanvas(mgr.canvas, doc);
      if (mgr.disposed) return;
      hydrateLineControls(mgr.canvas.getObjects());
      hydrateFrameChrome(mgr.canvas.getObjects());
      hydrateFrameMembership(mgr.canvas);
      hydrateFrameClipsOnCanvas(mgr.canvas);
      hydrateObjectLocks(mgr.canvas.getObjects());
      applyObjectCachePolicyOnCanvas(mgr.canvas.getObjects());
      mgr.applyViewport();
      mgr.emitSelection();
      prepareCanvasObjectsForPaint(mgr.canvas);
      paintCanvasNow(mgr.canvas);
      for (const listener of mgr.changeListeners) listener(doc);
    } finally {
      mgr.silent = false;
    }
  }

export async function restore(mgr: InfinityManager, doc: InfinityDocument) {
  return enqueueCanvasLoad(mgr, () => restoreNow(mgr, doc));
}
