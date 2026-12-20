import { getCanvas, saveCanvas } from "@/actions/canvas";
import {
  documentHasSkeletons,
  documentWithoutSkeletons,
} from "@/lib/infinity/build-skeleton-document";
import type { FabricObject } from "fabric";

import type { InfinityManager } from "@/lib/infinity/manager";
import {
  emptyInfinityDocument,
  isInfinityDocument,
  type InfinityDocument,
} from "@/lib/infinity/types";
import { withCanvasBatch } from "@/lib/infinity/canvas-batch";
import { CanvasIdPrefix } from "@/lib/keys";
import { useInfinityStore } from "@/store/useInfinityStore";

function isLiveSkeleton(obj: FabricObject): boolean {
  const meta = obj as FabricObject & {
    infinitySkeleton?: boolean;
    infinityObjectId?: string;
    infinityKind?: string;
  };
  if (meta.infinitySkeleton === true) return true;
  if (
    typeof meta.infinityObjectId === "string" &&
    meta.infinityObjectId.startsWith(CanvasIdPrefix.skeletonFrame)
  ) {
    return true;
  }
  const dash = obj.strokeDashArray;
  return (
    meta.infinityKind === "frame" &&
    obj.selectable === false &&
    Array.isArray(dash) &&
    dash.length > 0
  );
}

/** Drop placeholder frames from the live board without touching real slides. */
export function stripLiveSkeletonFrames(
  manager: InfinityManager | null,
): void {
  if (manager && !manager.disposed) {
    const doomed = manager.canvas.getObjects().filter(isLiveSkeleton);
    if (doomed.length > 0) {
      withCanvasBatch(manager.canvas, () => {
        manager.canvas.discardActiveObject();
        for (const obj of doomed) manager.canvas.remove(obj);
      });
    }
  }

  const store = useInfinityStore.getState();
  if (!documentHasSkeletons(store.document)) return;
  store.setDocument(documentWithoutSkeletons(store.document), false);
}

function asDocument(payload: unknown): InfinityDocument {
  return isInfinityDocument(payload) ? payload : emptyInfinityDocument();
}

function hasRealObjects(doc: InfinityDocument): boolean {
  return documentWithoutSkeletons(doc).objects.length > 0;
}

async function applyDocument(
  manager: InfinityManager | null,
  doc: InfinityDocument,
) {
  useInfinityStore.getState().setDocument(doc, false);
  useInfinityStore.getState().markClean();
  if (manager) await manager.loadDocument(doc);
}

async function persistDocument(canvasId: string, doc: InfinityDocument) {
  const store = useInfinityStore.getState();
  await saveCanvas({
    id: canvasId,
    canvasJSON: doc,
    title: store.canvasTitle,
    isPublic: store.isPublic,
  });
}

/**
 * Remove dashed placeholder frames from the live board and persist.
 * Real slides stay: a finished generation wins over a cancel cleanup.
 */
export async function discardSkeletonPlaceholders(
  manager: InfinityManager | null,
): Promise<boolean> {
  const store = useInfinityStore.getState();
  const live = manager?.snapshot() ?? store.document;
  const canvasId = store.canvasId;
  const liveHasSkeletons = documentHasSkeletons(live);

  if (canvasId) {
    try {
      const loaded = await getCanvas(canvasId);
      if (loaded.success) {
        const remote = asDocument(loaded.canvasJSON);
        if (!documentHasSkeletons(remote)) {
          if (liveHasSkeletons) await applyDocument(manager, remote);
          return liveHasSkeletons;
        }
        if (hasRealObjects(remote) && !liveHasSkeletons && hasRealObjects(live)) {
          return false;
        }
        const cleaned = documentWithoutSkeletons(remote);
        await applyDocument(manager, cleaned);
        await persistDocument(canvasId, cleaned);
        const again = await getCanvas(canvasId);
        if (again.success) {
          const latest = asDocument(again.canvasJSON);
          if (!documentHasSkeletons(latest) && hasRealObjects(latest)) {
            await applyDocument(manager, latest);
          }
        }
        return true;
      }
    } catch {
      /* fall through to local strip */
    }
  }

  if (!liveHasSkeletons) return false;
  const cleaned = documentWithoutSkeletons(live);
  await applyDocument(manager, cleaned);
  if (canvasId) await persistDocument(canvasId, cleaned);
  return true;
}
