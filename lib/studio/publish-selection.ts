import {
  findOwnPublishedWork,
  getCanvasItemPublicState,
  publishPublicWork,
  unpublishCanvasObjects,
} from "@/actions/public-feed";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import type { InfinityManager } from "@/lib/infinity/manager";
import { applyFrameBackgrounds } from "@/lib/infinity/frame-bg";
import {
  prepareCanvasObjectsForPaint,
  waitForCanvasImages,
} from "@/lib/infinity/serialize";
import type { SelectedCanvasObject } from "@/lib/infinity/selected-object";
import { captureFrameCompositeDataUrl } from "@/lib/infinity/manager/capture";
import {
  previewLooksFlat,
  shrinkPublicPreview,
} from "@/lib/studio/public-preview";
import {
  peekPublishBusy,
  setPublishBusy,
} from "@/lib/studio/pending-publish";
import type { PublicFeedKind, PublicWorkLayout } from "@/lib/studio/public-feed";

export type PublishDraftItem = {
  objectId: string;
  title: string;
  previewDataUrl: string;
  width: number | null;
  height: number | null;
  kind: "frame" | "element";
};

export type PublishDraft = {
  canvasId: string;
  layout: PublicWorkLayout;
  kind: PublicFeedKind;
  defaultTitle: string;
  items: PublishDraftItem[];
  existingId?: string;
  existingDescription?: string | null;
  existingDetails?: string | null;
};

async function attachExistingPublish(draft: PublishDraft): Promise<PublishDraft> {
  const result = await findOwnPublishedWork({
    canvasId: draft.canvasId,
    layout: draft.layout,
    objectIds: draft.items
      .map((item) => item.objectId)
      .filter((id): id is string => Boolean(id)),
  });
  if (!result.success || !result.work) return draft;
  return {
    ...draft,
    defaultTitle: result.work.title || draft.defaultTitle,
    existingId: result.work.id,
    existingDescription: result.work.description,
    existingDetails: result.work.details,
  };
}

export async function readSelectionPublicState(
  canvasId: string | null,
  objectId: string | null,
): Promise<boolean> {
  if (!canvasId || !objectId) return false;
  const result = await getCanvasItemPublicState({
    canvasId,
    objectIds: [objectId],
  });
  return result.success ? result.isPublic : false;
}

export async function readObjectsPublicState(
  canvasId: string | null,
  objectIds: string[],
): Promise<boolean> {
  if (!canvasId || objectIds.length === 0) return false;
  const result = await getCanvasItemPublicState({ canvasId, objectIds });
  return result.success ? result.isPublic : false;
}

function isPublishImage(object: { type?: string }) {
  return object.type === "image" || object.type === "Image";
}

function sortCanvasObjects<T extends { top?: number; left?: number }>(
  objects: T[],
) {
  return objects.slice().sort((a, b) => {
    const top = (a.top ?? 0) - (b.top ?? 0);
    if (Math.abs(top) > 8) return top;
    return (a.left ?? 0) - (b.left ?? 0);
  });
}

function selectedObjects(
  manager: InfinityManager,
  selected: SelectedCanvasObject,
) {
  return sortCanvasObjects(
    (selected.kind === "multi"
      ? manager.getActiveObjects()
      : [manager.getActiveObject()]
    ).filter((object): object is NonNullable<typeof object> => Boolean(object)),
  );
}

/** Frames are slides when the board has them; otherwise canvas images form the carousel. */
export function listCarouselSlideObjects(manager: InfinityManager) {
  const objects = manager.getObjects();
  const frames = objects.filter((obj) => isInfinityFrame(obj));
  if (frames.length > 0) return sortCanvasObjects(frames);
  return sortCanvasObjects(objects.filter((obj) => isPublishImage(obj)));
}

function frameSlideId(object: { infinityObjectId?: string }) {
  return typeof object.infinityObjectId === "string"
    ? object.infinityObjectId.trim()
    : "";
}

function frameHasSlideContent(
  manager: InfinityManager,
  frame: ReturnType<InfinityManager["getObjects"]>[number],
) {
  const meta = frame as {
    infinityObjectId?: string;
    infinityFrameBgSrc?: string;
    infinitySkeleton?: boolean;
  };
  if (meta.infinitySkeleton) return false;
  if (typeof meta.infinityFrameBgSrc === "string" && meta.infinityFrameBgSrc.trim()) {
    return true;
  }
  const id = frameSlideId(meta);
  if (!id) return false;
  return manager.getObjects().some((object) => {
    const child = object as { infinityFrameId?: string };
    return child.infinityFrameId === id;
  });
}

function slidesForCarouselPublish(manager: InfinityManager) {
  const slides = listCarouselSlideObjects(manager);
  const frames = slides.filter((object) => isInfinityFrame(object));
  if (frames.length === 0) return slides;
  const filled = frames.filter((frame) => frameHasSlideContent(manager, frame));
  return filled.length > 0 ? filled : frames;
}

function waitForPaint() {
  return new Promise<void>((resolve) => {
    if (typeof requestAnimationFrame !== "function") {
      resolve();
      return;
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

async function captureSlidePreview(
  manager: InfinityManager,
  object: ReturnType<InfinityManager["getActiveObjects"]>[number],
) {
  let raw = manager.captureObjectDataUrl(object, "png");
  if (!raw) return null;
  let preview = await shrinkPublicPreview(raw);
  if (!isInfinityFrame(object) || !frameHasSlideContent(manager, object)) {
    return preview;
  }
  if (!(await previewLooksFlat(preview.dataUrl))) return preview;

  await waitForPaint();
  prepareCanvasObjectsForPaint(manager.canvas);
  raw = manager.captureObjectDataUrl(object, "png");
  if (raw) preview = await shrinkPublicPreview(raw);
  if (!(await previewLooksFlat(preview.dataUrl))) return preview;

  const rebuilt = captureFrameCompositeDataUrl(manager, object, "png");
  if (!rebuilt) return preview;
  return shrinkPublicPreview(rebuilt);
}

async function captureItems(
  manager: InfinityManager,
  objects: ReturnType<InfinityManager["getActiveObjects"]>,
  title: string,
): Promise<PublishDraftItem[] | { error: string }> {
  const canvas = manager.canvas;
  const prevSelection = canvas.selection;
  const prevSkipTargetFind = canvas.skipTargetFind;
  canvas.selection = false;
  canvas.skipTargetFind = true;
  canvas.discardActiveObject();
  try {
    await applyFrameBackgrounds(canvas);
    await waitForCanvasImages(canvas);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      await document.fonts.ready;
    }
    prepareCanvasObjectsForPaint(canvas);
    canvas.renderAll();
    await waitForPaint();
    const items: PublishDraftItem[] = [];
    for (const [index, object] of objects.entries()) {
      const objectId = manager.ensureObjectId(object);
      if (!objectId) return { error: "selection" };
      const preview = await captureSlidePreview(manager, object);
      if (!preview) return { error: "preview" };
      const kind = isInfinityFrame(object) ? "frame" : "element";
      items.push({
        objectId,
        title:
          objects.length > 1
            ? `${String(index + 1).padStart(2, "0")} · ${title}`
            : title,
        previewDataUrl: preview.dataUrl,
        width: preview.width,
        height: preview.height,
        kind,
      });
    }
    return items;
  } finally {
    canvas.selection = prevSelection;
    canvas.skipTargetFind = prevSkipTargetFind;
    canvas.requestRenderAll();
  }
}

export async function buildSelectionPublishDraft(options: {
  manager: InfinityManager;
  canvasId: string | null;
  selected: SelectedCanvasObject;
  title: string;
}): Promise<PublishDraft | { error: string }> {
  const { manager, canvasId, selected, title } = options;
  if (!canvasId) return { error: "canvas" };
  const objects = selectedObjects(manager, selected);
  if (objects.length === 0) return { error: "selection" };
  const items = await captureItems(manager, objects, title);
  if ("error" in items) return items;
  const framesOnly = items.every((item) => item.kind === "frame");
  const imagesOnly = objects.every((object) => isPublishImage(object));
  const layout: PublicWorkLayout =
    items.length === 1
      ? "single"
      : framesOnly || imagesOnly
        ? "carousel"
        : "elements";
  const kind: PublicFeedKind =
    layout === "carousel"
      ? "canvas"
      : items[0]?.kind === "frame"
        ? "frame"
        : "element";
  return {
    canvasId,
    layout,
    kind,
    defaultTitle: title.trim() || kind,
    items,
  };
}

export async function buildCarouselPublishDraft(options: {
  manager: InfinityManager;
  canvasId: string | null;
  title: string;
}): Promise<PublishDraft | { error: string }> {
  const { manager, canvasId, title } = options;
  if (!canvasId) return { error: "canvas" };
  const slides = slidesForCarouselPublish(manager);
  if (slides.length === 0) return { error: "selection" };
  const items = await captureItems(manager, slides, title);
  if ("error" in items) return items;
  return {
    canvasId,
    layout: "carousel",
    kind: "canvas",
    defaultTitle: title.trim() || "carousel",
    items,
  };
}

export async function publishDraftWork(
  draft: PublishDraft,
  meta: { title: string; description: string; details: string },
): Promise<{ success: true; id: string } | { success: false; error: string }> {
  const result = await publishPublicWork({
    canvasId: draft.canvasId,
    layout: draft.layout,
    kind: draft.kind,
    title: meta.title.trim() || draft.defaultTitle,
    description: meta.description.trim() || null,
    details: meta.details.trim() || null,
    items: draft.items.map((item) => ({
      objectId: item.objectId,
      title: item.title,
      previewDataUrl: item.previewDataUrl,
      width: item.width,
      height: item.height,
    })),
  });
  if (!result.success) return result;
  return { success: true, id: result.id };
}

export async function unpublishSelection(options: {
  canvasId: string | null;
  objectIds: string[];
}): Promise<{ success: true } | { success: false; error: string }> {
  if (!options.canvasId) return { success: false, error: "canvas" };
  const result = await unpublishCanvasObjects({
    canvasId: options.canvasId,
    objectIds: options.objectIds,
  });

  if (!result.success) return result;
  return { success: true };
}

export async function beginSelectionPublish(options: {
  manager: InfinityManager;
  canvasId: string | null;
  selected: SelectedCanvasObject;
  title: string;
}): Promise<{ success: true } | { success: false; error: string }> {
  const draft = await buildSelectionPublishDraft(options);
  if ("error" in draft) return { success: false, error: draft.error };
  const attached = await attachExistingPublish(draft);
  const { stashPendingPublish } = await import("@/lib/studio/pending-publish");
  stashPendingPublish(attached);
  if (attached.layout === "carousel") {
    const { useInfinityStore } = await import("@/store/useInfinityStore");
    useInfinityStore.getState().requestChatOpen();
  }
  return { success: true };
}

export async function beginCarouselPublish(options: {
  manager: InfinityManager;
  canvasId: string | null;
  title: string;
}): Promise<{ success: true } | { success: false; error: string }> {
  if (peekPublishBusy()) return { success: false, error: "busy" };
  setPublishBusy(true);
  const { useInfinityStore } = await import("@/store/useInfinityStore");
  useInfinityStore.getState().requestChatOpen();
  try {
    const draft = await buildCarouselPublishDraft(options);
    if ("error" in draft) return { success: false, error: draft.error };
    const { stashPendingPublish } = await import("@/lib/studio/pending-publish");
    stashPendingPublish(await attachExistingPublish(draft));
    return { success: true };
  } finally {
    setPublishBusy(false);
  }
}

/** Republish an already public carousel with its current title and copy. */
export async function republishCarouselNow(options: {
  manager: InfinityManager;
  canvasId: string | null;
  title: string;
}): Promise<
  | { success: true; title: string }
  | { success: false; error: string }
> {
  if (peekPublishBusy()) return { success: false, error: "busy" };
  setPublishBusy(true);
  try {
    return await republishCarouselDraft(options);
  } finally {
    setPublishBusy(false);
  }
}

async function republishCarouselDraft(options: {
  manager: InfinityManager;
  canvasId: string | null;
  title: string;
}): Promise<
  | { success: true; title: string }
  | { success: false; error: string }
> {
  const draft = await buildCarouselPublishDraft(options);
  if ("error" in draft) return { success: false, error: draft.error };
  const attached = await attachExistingPublish(draft);
  if (!attached.existingId) return { success: false, error: "selection" };
  const title = attached.defaultTitle.trim() || options.title.trim() || "carousel";
  const result = await publishDraftWork(attached, {
    title,
    description: attached.existingDescription ?? "",
    details: attached.existingDetails ?? "",
  });
  if (result.success === false) {
    return { success: false, error: result.error };
  }
  const { carouselPublishSignature, writePublishedCarouselSignature } =
    await import("@/lib/studio/carousel-publish-sync");
  const { emitPublicFeed } = await import("@/store/events");
  writePublishedCarouselSignature(
    attached.canvasId,
    carouselPublishSignature(options.manager.snapshot()),
  );
  emitPublicFeed();
  return { success: true, title };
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
  const objects = selectedObjects(options.manager, options.selected);
  const objectIds = objects
    .map((object) => options.manager.ensureObjectId(object))
    .filter((id): id is string => Boolean(id));
  if (!options.makePublic) {
    const result = await unpublishSelection({
      canvasId: options.canvasId,
      objectIds,
    });
    if (result.success === false) return result;
    return { success: true, published: 0 };
  }
  return { success: false, error: "publish-chat" };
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
  if (!options.canvasId) return { success: false, error: "canvas" };
  if (!options.makePublic) {
    const slides = slidesForCarouselPublish(options.manager);
    const objectIds = slides
      .map((slide) => options.manager.ensureObjectId(slide))
      .filter((id): id is string => Boolean(id));
    const result = await unpublishCanvasObjects({
      canvasId: options.canvasId,
      objectIds,
      carousel: true,
    });
    if (result.success === false) {
      return { success: false, error: result.error };
    }
    return { success: true, published: 0 };
  }
  return { success: false, error: "publish-chat" };
}
