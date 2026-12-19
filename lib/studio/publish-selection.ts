import {
  getCanvasItemPublicState,
  publishCanvasItem,
  setCanvasPublic,
  unpublishCanvasItem,
} from "@/actions/public-feed";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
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

export async function readObjectsPublicState(
  canvasId: string | null,
  objectIds: string[],
): Promise<boolean> {
  if (!canvasId || objectIds.length === 0) return false;
  const states = await Promise.all(
    objectIds.map((objectId) => readSelectionPublicState(canvasId, objectId)),
  );
  return states.every(Boolean);
}

async function publishOne(options: {
  manager: InfinityManager;
  canvasId: string;
  object: ReturnType<InfinityManager["getActiveObjects"]>[number];
  title: string;
}): Promise<{ success: true } | { success: false; error: string }> {
  const { manager, canvasId, object, title } = options;
  const objectId = manager.ensureObjectId(object);
  if (!objectId) return { success: false, error: "selection" };
  const raw = manager.captureObjectDataUrl(object, "jpeg", 0.86);
  if (!raw) return { success: false, error: "preview" };
  const preview = await shrinkPublicPreview(raw);
  const kind = isInfinityFrame(object) ? "frame" : "element";
  const result = await publishCanvasItem({
    canvasId,
    objectId,
    kind,
    title: title.trim() || kind,
    previewDataUrl: preview.dataUrl,
    width: preview.width,
    height: preview.height,
  });
  if (!result.success) return result;
  return { success: true };
}

export async function toggleSelectionPublic(options: {
  manager: InfinityManager;
  canvasId: string | null;
  selected: SelectedCanvasObject;
  title: string;
  makePublic: boolean;
}): Promise<
  | { success: true; published: number; canvasPublic?: boolean }
  | { success: false; error: string }
> {
  const { manager, canvasId, selected, title, makePublic } = options;
  if (!canvasId) {
    return { success: false, error: "canvas" };
  }

  const objects = (
    selected.kind === "multi"
      ? manager.getActiveObjects()
      : [manager.getActiveObject()]
  )
    .filter((object): object is NonNullable<typeof object> => Boolean(object))
    .slice()
    .sort((a, b) => {
      const top = (a.top ?? 0) - (b.top ?? 0);
      if (Math.abs(top) > 8) return top;
      return (a.left ?? 0) - (b.left ?? 0);
    });

  if (!makePublic) {
    let lastError: string | null = null;
    for (const object of objects) {
      const objectId = manager.ensureObjectId(object);
      if (!objectId) continue;
      const result = await unpublishCanvasItem({ canvasId, objectId });
      if (result.success === false) lastError = result.error;
    }
    if (lastError) return { success: false, error: lastError };
    return { success: true, published: 0 };
  }

  if (objects.length === 0) {
    return { success: false, error: "selection" };
  }

  let published = 0;
  for (const [index, object] of objects.entries()) {
    const result = await publishOne({
      manager,
      canvasId,
      object,
      title:
        objects.length > 1
          ? `${String(index + 1).padStart(2, "0")} · ${title}`
          : title,
    });
    if (result.success === false) return result;
    published += 1;
  }

  if (objects.length >= 2) {
    const canvasResult = await setCanvasPublic({ canvasId, isPublic: true });
    if (canvasResult.success === false) return canvasResult;
    return { success: true, published, canvasPublic: true };
  }
  return { success: true, published };
}

export async function publishCarouselFrames(options: {
  manager: InfinityManager;
  canvasId: string | null;
  title: string;
  makePublic: boolean;
}): Promise<
  | { success: true; published: number }
  | { success: false; error: string }
> {
  const { manager, canvasId, title, makePublic } = options;
  if (!canvasId) return { success: false, error: "canvas" };

  const frames = manager
    .getObjects()
    .filter((obj) => isInfinityFrame(obj))
    .slice()
    .sort((a, b) => {
      const top = (a.top ?? 0) - (b.top ?? 0);
      if (Math.abs(top) > 8) return top;
      return (a.left ?? 0) - (b.left ?? 0);
    });

  if (frames.length === 0) {
    return { success: false, error: "selection" };
  }

  if (!makePublic) {
    for (const frame of frames) {
      const objectId = manager.ensureObjectId(frame);
      if (!objectId) continue;
      const result = await unpublishCanvasItem({ canvasId, objectId });
      if (result.success === false) {
        return { success: false, error: result.error };
      }
    }
    const canvasResult = await setCanvasPublic({ canvasId, isPublic: false });
    if (canvasResult.success === false) return canvasResult;
    return { success: true, published: 0 };
  }

  let published = 0;
  for (const [index, frame] of frames.entries()) {
    const result = await publishOne({
      manager,
      canvasId,
      object: frame,
      title: `${String(index + 1).padStart(2, "0")} · ${title}`,
    });
    if (result.success === false) return result;
    published += 1;
  }
  const canvasResult = await setCanvasPublic({ canvasId, isPublic: true });
  if (canvasResult.success === false) return canvasResult;
  return { success: true, published };
}
