import {
  getCanvasItemPublicState,
  publishCanvasItem,
  unpublishCanvasItem,
} from "@/actions/public-feed";
import type { InfinityManager } from "@/lib/infinity/manager";
import type { SelectedCanvasObject } from "@/lib/infinity/selected-object";
import { shrinkPublicPreview } from "@/lib/studio/public-preview";

export async function readSelectionPublicState(
  canvasId: string | null,
  objectId: string | null,
): Promise<boolean> {
  if (!canvasId || !objectId) return false;
  const result = await getCanvasItemPublicState({ canvasId, objectId });
  return result.success ? result.isPublic : false;
}

export async function toggleSelectionPublic(options: {
  manager: InfinityManager;
  canvasId: string | null;
  selected: SelectedCanvasObject;
  title: string;
  makePublic: boolean;
}): Promise<{ success: true } | { success: false; error: string }> {
  const { manager, canvasId, selected, title, makePublic } = options;
  if (!canvasId) {
    return { success: false, error: "canvas" };
  }
  const objectId = selected.id ?? manager.ensureSelectionObjectId();
  if (!objectId) {
    return { success: false, error: "selection" };
  }

  if (!makePublic) {
    const result = await unpublishCanvasItem({ canvasId, objectId });
    if (!result.success) return result;
    return { success: true };
  }

  const raw = manager.captureSelectionDataUrl("jpeg", 0.86);
  if (!raw) {
    return { success: false, error: "preview" };
  }
  const preview = await shrinkPublicPreview(raw);
  const kind = selected.kind === "frame" ? "frame" : "element";
  const result = await publishCanvasItem({
    canvasId,
    objectId,
    kind,
    title: title.trim() || selected.name || selected.text || kind,
    previewDataUrl: preview.dataUrl,
    width: preview.width,
    height: preview.height,
  });
  if (!result.success) return result;
  return { success: true };
}
