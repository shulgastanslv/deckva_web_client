import {
  findOwnPublishedWork,
  getCanvasItemPublicState,
  getOwnCarouselPublishState,
  publishPublicWork,
  unpublishCanvasObjects,
} from "@/actions/public-feed";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import type { InfinityManager } from "@/lib/infinity/manager";
import { applyFrameBackgrounds } from "@/lib/infinity/frame-bg";
import { hydrateFrameClipsOnCanvas } from "@/lib/infinity/frame-clip";
import {
  getMediaElement,
  type MediaMeta,
} from "@/lib/infinity/media-objects";
import {
  prepareCanvasObjectsForPaint,
  waitForCanvasImages,
} from "@/lib/infinity/serialize";
import type { SelectedCanvasObject } from "@/lib/infinity/selected-object";
import {
  beginCanvasCapture,
  captureFrameCompositeDataUrl,
} from "@/lib/infinity/manager/capture";
import {
  readVideoDuration,
  videoDurationTooLong,
  VIDEO_TOO_LONG,
} from "@/lib/infinity/video-duration";
import { compressVideoToDataUrl } from "@/lib/infinity/compress-video";
import {
  previewLooksFlat,
  shrinkPublicPreview,
} from "@/lib/studio/public-preview";
import {
  peekPublishBusy,
  peekPublishEpoch,
  publishWasCancelled,
  setPublishBusy,
} from "@/lib/studio/pending-publish";
import {
  isPublicVideoDataUrl,
  PUBLIC_VIDEO_MAX_CHARS,
  type PublicFeedKind,
  type PublicWorkLayout,
} from "@/lib/studio/public-feed";
import {
  carouselGroupForWork,
  carouselGroupFromSlides,
  listCarouselSlideObjects,
  publishableCarouselSlides,
  resolvePublishCarouselGroup,
  type CarouselGroup,
} from "@/lib/studio/carousel-groups";
import {
  clipPublishText,
  clipPublishTitle,
  composePublishDetails,
  publicWorkCarouselId,
  publicWorkStyleId,
} from "@/lib/studio/public-work-style";

export { listCarouselSlideObjects };

export type PublishDraftItem = {
  objectId: string;
  title: string;
  previewDataUrl: string;
  mediaDataUrl?: string | null;
  width: number | null;
  height: number | null;
  kind: "frame" | "element" | "video";
};

export type PublishDraft = {
  canvasId: string;
  layout: PublicWorkLayout;
  kind: PublicFeedKind;
  defaultTitle: string;
  items: PublishDraftItem[];
  style?: string | null;
  groupId?: string | null;
  existingId?: string;
  existingDescription?: string | null;
  existingDetails?: string | null;
};

async function attachExistingPublish(draft: PublishDraft): Promise<PublishDraft> {
  const result = await findOwnPublishedWork({
    canvasId: draft.canvasId,
    layout: draft.layout,
    groupId: draft.groupId ?? null,
    objectIds: draft.items
      .map((item) => item.objectId)
      .filter((id): id is string => Boolean(id)),
  });
  if (!result.success || !result.work) return draft;
  const existingStyle = publicWorkStyleId(null, result.work.details);
  return {
    ...draft,
    defaultTitle: result.work.title || draft.defaultTitle,
    style: draft.style || existingStyle,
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

/** True when the carousel group under the current selection is already public. */
export async function readSelectionCarouselPublic(
  manager: InfinityManager,
  canvasId: string | null,
): Promise<boolean> {
  if (!canvasId) return false;
  const group = resolvePublishCarouselGroup(manager);
  if (!group) return false;
  const objectIds = group.slides
    .map((slide) => manager.ensureObjectId(slide))
    .filter((id): id is string => Boolean(id));
  if (objectIds.length === 0) return false;
  const result = await getOwnCarouselPublishState({ canvasId });
  if (!result.success) return false;
  const wanted = new Set(objectIds);
  return result.works.some((work) => {
    if (group.generationId && publicWorkCarouselId(work.details) === group.generationId) {
      return true;
    }
    return work.objectIds.some((id) => wanted.has(id));
  });
}

function isPublishImage(object: { type?: string }) {
  return object.type === "image" || object.type === "Image";
}

function isPublishVideo(object: MediaMeta) {
  return object.infinityMediaKind === "video" || object.infinityKind === "video";
}

async function capturePublishVideo(
  object: MediaMeta,
): Promise<string | { error: string }> {
  const src =
    typeof object.infinityMediaSrc === "string"
      ? object.infinityMediaSrc.trim()
      : "";
  const element = getMediaElement(object);
  const playable = src || element?.currentSrc || element?.src || "";
  if (!playable) return { error: "preview" };
  const liveDuration =
    element && Number.isFinite(element.duration) && element.duration > 0
      ? element.duration
      : await readVideoDuration(playable);
  if (videoDurationTooLong(liveDuration)) return { error: VIDEO_TOO_LONG };

  let media = playable;
  if (!isPublicVideoDataUrl(media) || media.length > PUBLIC_VIDEO_MAX_CHARS) {
    try {
      const blob = await fetch(playable).then((response) => {
        if (!response.ok) throw new Error("video");
        return response.blob();
      });
      media = await compressVideoToDataUrl(blob);
    } catch {
      return { error: "preview" };
    }
  }
  if (!isPublicVideoDataUrl(media) || media.length > PUBLIC_VIDEO_MAX_CHARS) {
    return { error: "preview" };
  }
  return media;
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
  const id =
    typeof meta.infinityObjectId === "string" ? meta.infinityObjectId.trim() : "";
  if (!id) return false;
  return manager.getObjects().some((object) => {
    const child = object as { infinityFrameId?: string };
    return child.infinityFrameId === id;
  });
}

function slidesForCarouselPublish(manager: InfinityManager) {
  const group = resolvePublishCarouselGroup(manager);
  if (group && group.slides.length > 0) return group.slides;
  return publishableCarouselSlides(manager);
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
  const epoch = peekPublishEpoch();
  const releaseCapture = beginCanvasCapture(manager);
  canvas.selection = false;
  canvas.skipTargetFind = true;
  canvas.discardActiveObject();
  try {
    await applyFrameBackgrounds(canvas);
    await waitForCanvasImages(canvas);
    hydrateFrameClipsOnCanvas(canvas);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      await document.fonts.ready;
    }
    if (publishWasCancelled(epoch)) return { error: "cancelled" };
    prepareCanvasObjectsForPaint(canvas);
    canvas.renderAll();
    await waitForPaint();
    const items: PublishDraftItem[] = [];
    for (const [index, object] of objects.entries()) {
      if (publishWasCancelled(epoch)) return { error: "cancelled" };
      const objectId = manager.ensureObjectId(object);
      if (!objectId) return { error: "selection" };
      const preview = await captureSlidePreview(manager, object);
      if (publishWasCancelled(epoch)) return { error: "cancelled" };
      if (!preview) return { error: "preview" };
      const video = isPublishVideo(object as MediaMeta);
      let mediaDataUrl: string | null = null;
      if (video) {
        const captured = await capturePublishVideo(object as MediaMeta);
        if (publishWasCancelled(epoch)) return { error: "cancelled" };
        if (typeof captured !== "string") return captured;
        mediaDataUrl = captured;
      }
      const kind = isInfinityFrame(object)
        ? "frame"
        : video
          ? "video"
          : "element";
      items.push({
        objectId,
        title: clipPublishTitle(
          objects.length > 1
            ? `${String(index + 1).padStart(2, "0")} · ${title}`
            : title,
          "slide",
        ),
        previewDataUrl: preview.dataUrl,
        mediaDataUrl,
        width: preview.width,
        height: preview.height,
        kind,
      });
    }
    return items;
  } finally {
    canvas.selection = prevSelection;
    canvas.skipTargetFind = prevSkipTargetFind;
    releaseCapture();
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
  const videosOnly = items.every((item) => item.kind === "video");
  const imagesOnly =
    !videosOnly &&
    objects.every(
      (object) =>
        isPublishImage(object) && !isPublishVideo(object as MediaMeta),
    );
  const layout: PublicWorkLayout = videosOnly
    ? items.length === 1
      ? "video"
      : "elements"
    : items.length === 1
      ? "single"
      : framesOnly || imagesOnly
        ? "carousel"
        : "elements";
  const kind: PublicFeedKind = videosOnly
    ? "video"
    : layout === "carousel"
      ? "canvas"
      : items[0]?.kind === "frame"
        ? "frame"
        : "element";
  const group =
    layout === "carousel" ? carouselGroupFromSlides(manager, objects) : null;
  return {
    canvasId,
    layout,
    kind,
    defaultTitle: clipPublishTitle(group?.topic || title.trim() || kind, kind),
    items,
    style: layout === "carousel" ? group?.style ?? null : null,
    groupId: layout === "carousel" ? group?.generationId ?? null : null,
  };
}

export async function buildCarouselPublishDraft(options: {
  manager: InfinityManager;
  canvasId: string | null;
  title: string;
  group?: CarouselGroup | null;
}): Promise<PublishDraft | { error: string }> {
  const { manager, canvasId, title } = options;
  if (!canvasId) return { error: "canvas" };
  const group = options.group ?? resolvePublishCarouselGroup(manager);
  const slides = group?.slides ?? slidesForCarouselPublish(manager);
  if (slides.length === 0) return { error: "selection" };
  const items = await captureItems(
    manager,
    slides,
    group?.topic || title,
  );
  if ("error" in items) return items;
  return {
    canvasId,
    layout: "carousel",
    kind: "canvas",
    defaultTitle: clipPublishTitle(
      group?.topic?.trim() || title.trim() || "carousel",
    ),
    items,
    style: group?.style ?? null,
    groupId: group?.generationId ?? null,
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
    title: clipPublishTitle(meta.title.trim() || draft.defaultTitle),
    description: clipPublishText(meta.description),
    details: clipPublishText(meta.details),
    items: draft.items.map((item) => ({
      objectId: item.objectId,
      title: clipPublishTitle(item.title, "slide"),
      previewDataUrl: item.previewDataUrl,
      mediaDataUrl: item.mediaDataUrl ?? null,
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
  if (peekPublishBusy()) return { success: false, error: "busy" };
  setPublishBusy(true);
  let draft: Awaited<ReturnType<typeof buildSelectionPublishDraft>>;
  try {
    draft = await buildSelectionPublishDraft(options);
  } finally {
    setPublishBusy(false);
  }
  if ("error" in draft) return { success: false, error: draft.error };
  const attached = await attachExistingPublish(draft);
  const { stashPendingPublish } = await import("@/lib/studio/pending-publish");
  stashPendingPublish(attached);
  const { useInfinityStore } = await import("@/store/useInfinityStore");
  useInfinityStore.getState().requestChatOpen();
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
    if ("error" in draft) {
      return {
        success: false,
        error: draft.error === "cancelled" ? "cancelled" : draft.error,
      };
    }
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
    if (!options.canvasId) return { success: false, error: "canvas" };
    return await republishPublishedGroups({
      manager: options.manager,
      canvasId: options.canvasId,
      title: options.title,
    });
  } finally {
    setPublishBusy(false);
  }
}

async function republishCarouselDraft(options: {
  manager: InfinityManager;
  canvasId: string | null;
  title: string;
  group?: CarouselGroup | null;
}): Promise<
  | { success: true; title: string }
  | { success: false; error: string }
> {
  const epoch = peekPublishEpoch();
  const draft = await buildCarouselPublishDraft(options);
  if ("error" in draft) return { success: false, error: draft.error };
  if (publishWasCancelled(epoch)) return { success: false, error: "cancelled" };
  const attached = await attachExistingPublish(draft);
  if (!attached.existingId) return { success: false, error: "selection" };
  const title = clipPublishTitle(
    attached.defaultTitle.trim() || options.title.trim() || "carousel",
  );
  const style =
    attached.style || publicWorkStyleId(null, attached.existingDetails);
  const result = await publishDraftWork(attached, {
    title,
    description: attached.existingDescription ?? "",
    details: composePublishDetails(
      attached.existingDetails,
      style,
      attached.groupId,
    ),
  });
  if (result.success === false) {
    return { success: false, error: result.error };
  }
  const { carouselPublishSignature, writePublishedCarouselSignature } =
    await import("@/lib/studio/carousel-publish-sync");
  const { emitPublicFeed } = await import("@/store/events");
  writePublishedCarouselSignature(
    attached.canvasId,
    carouselPublishSignature(
      options.manager.snapshot(),
      attached.items.map((item) => item.objectId),
    ),
    attached.groupId,
  );
  emitPublicFeed();
  return { success: true, title };
}

async function republishPublishedGroups(options: {
  manager: InfinityManager;
  canvasId: string;
  title: string;
}): Promise<
  | { success: true; title: string }
  | { success: false; error: string }
> {
  const selected = options.manager.getActiveObjects().length
    ? resolvePublishCarouselGroup(options.manager)
    : null;
  if (selected) {
    const selectedResult = await republishCarouselDraft({
      ...options,
      group: selected,
    });
    if (selectedResult.success === false) {
      if (selectedResult.error !== "selection") return selectedResult;
    } else {
      return selectedResult;
    }
  }

  const state = await getOwnCarouselPublishState({ canvasId: options.canvasId });
  if (!state.success || state.works.length === 0) {
    return { success: false, error: "selection" };
  }
  const { carouselPublishSignature, readPublishedCarouselSignature } =
    await import("@/lib/studio/carousel-publish-sync");
  const doc = options.manager.snapshot();
  let lastTitle = options.title.trim() || "carousel";
  let updated = 0;
  for (const work of state.works) {
    const group = carouselGroupForWork(options.manager, work);
    if (!group) continue;
    const groupId = publicWorkCarouselId(work.details) ?? group.generationId;
    const signature = carouselPublishSignature(doc, work.objectIds);
    if (readPublishedCarouselSignature(options.canvasId, groupId) === signature) {
      continue;
    }
    const result = await republishCarouselDraft({
      ...options,
      group,
    });
    if (result.success === false) return result;
    lastTitle = result.title;
    updated += 1;
  }
  if (updated === 0) {
    const fallback = carouselGroupForWork(options.manager, state.works[0]!);
    return republishCarouselDraft({ ...options, group: fallback });
  }
  return { success: true, title: lastTitle };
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
