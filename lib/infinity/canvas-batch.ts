import type { Canvas } from "fabric";

const batchLocks = new WeakMap<Canvas, number>();

/**
 * Add or remove many objects without a paint per mutation.
 * Fabric queues renders anyway; one paint after the batch matches the many-objects demo.
 */
export function withCanvasBatch<T>(canvas: Canvas, run: () => T): T {
  const depth = (batchLocks.get(canvas) ?? 0) + 1;
  batchLocks.set(canvas, depth);
  const previous = canvas.renderOnAddRemove;
  canvas.renderOnAddRemove = false;
  try {
    return run();
  } finally {
    const next = Math.max(0, (batchLocks.get(canvas) ?? 1) - 1);
    batchLocks.set(canvas, next);
    if (next === 0) {
      canvas.renderOnAddRemove = previous;
      canvas.requestRenderAll();
    }
  }
}

export async function withCanvasBatchAsync<T>(
  canvas: Canvas,
  run: () => Promise<T>,
): Promise<T> {
  const depth = (batchLocks.get(canvas) ?? 0) + 1;
  batchLocks.set(canvas, depth);
  const previous = canvas.renderOnAddRemove;
  canvas.renderOnAddRemove = false;
  try {
    return await run();
  } finally {
    const next = Math.max(0, (batchLocks.get(canvas) ?? 1) - 1);
    batchLocks.set(canvas, next);
    if (next === 0) {
      canvas.renderOnAddRemove = previous;
      canvas.requestRenderAll();
    }
  }
}
