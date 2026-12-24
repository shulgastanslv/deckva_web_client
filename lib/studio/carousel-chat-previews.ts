import type { FabricObject } from "fabric";

import { captureFrameCompositeDataUrl, prepareSlideCapture } from "@/lib/infinity/manager/capture";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";
import { previewLooksFlat, shrinkPublicPreview } from "@/lib/studio/public-preview";
import {
  listCarouselGroups,
  type CarouselGroup,
} from "@/lib/studio/carousel-groups";
import {
  ChatMessageKind,
  ChatMessageRole,
} from "@/lib/studio/chat-types";
import type { LocalChatMessage } from "@/lib/studio/chat-message";

function isCarouselMessage(item: LocalChatMessage): boolean {
  if (item.mediaKind) return false;
  if (item.format === "text" && (item.frameCount ?? 0) === 0) return false;
  return (
    item.role === ChatMessageRole.Generation ||
    item.kind === ChatMessageKind.Media
  );
}

function foundPhotoUrls(item: LocalChatMessage): string[] {
  if (item.sourceUrls?.length) return item.sourceUrls;
  return (item.previewUrls ?? []).filter((url) => !url.startsWith("data:image/"));
}

function groupForMessage(
  groups: CarouselGroup[],
  item: LocalChatMessage,
): CarouselGroup | null {
  const wanted = item.groupId?.trim() ?? "";
  if (wanted) {
    const match = groups.find(
      (group) => group.id === wanted || group.generationId === wanted,
    );
    if (match) return match;
  }
  if (groups.length === 1) return groups[0] ?? null;
  return null;
}

async function captureSlides(
  manager: InfinityManager,
  slides: FabricObject[],
): Promise<string[]> {
  const urls: string[] = [];
  for (const slide of slides) {
    const raw = isInfinityFrame(slide)
      ? captureFrameCompositeDataUrl(manager, slide, "jpeg", 0.82)
      : manager.captureObjectDataUrl(slide, "jpeg", 0.82);
    if (!raw) continue;
    try {
      const shrunk = await shrinkPublicPreview(raw);
      urls.push(shrunk.dataUrl);
    } catch {
      urls.push(raw);
    }
  }
  return urls;
}

/** Render the live carousel frames so chat shows the designed slides, not raw photos. */
export async function captureCarouselChatPreviews(
  manager: InfinityManager,
  groupId: string | null | undefined,
): Promise<string[]> {
  await prepareSlideCapture(manager);
  const groups = listCarouselGroups(manager);
  const wanted = groupId?.trim() ?? "";
  const group =
    (wanted
      ? groups.find((item) => item.id === wanted || item.generationId === wanted)
      : null) ?? (groups.length === 1 ? groups[0] : null);
  if (!group) return [];
  return captureSlides(manager, group.slides);
}

export async function hydrateCarouselChatPreviews(
  manager: InfinityManager,
  messages: LocalChatMessage[],
): Promise<LocalChatMessage[] | null> {
  const carouselMessages = messages.filter(isCarouselMessage);
  if (carouselMessages.length === 0) return null;

  await prepareSlideCapture(manager);
  const groups = listCarouselGroups(manager);
  if (groups.length === 0) return null;

  let changed = false;
  const next: LocalChatMessage[] = [];
  for (const item of messages) {
    if (!isCarouselMessage(item)) {
      next.push(item);
      continue;
    }
    const group = groupForMessage(groups, item);
    if (!group) {
      next.push(item);
      continue;
    }
    const urls = await captureSlides(manager, group.slides);
    if (urls.length === 0) {
      next.push(item);
      continue;
    }
    const previous = item.previewUrls ?? [];
    if (previous.length > 0) {
      let capturedFlat = 0;
      for (const url of urls) {
        try {
          if (await previewLooksFlat(url)) capturedFlat += 1;
        } catch {
          capturedFlat += 1;
        }
      }
      if (capturedFlat === urls.length) {
        next.push(item);
        continue;
      }
    }
    const sourceUrls = foundPhotoUrls(item);
    changed = true;
    next.push({
      ...item,
      previewUrls: urls,
      frameCount: urls.length,
      groupId: group.generationId ?? group.id,
      sourceUrls: sourceUrls.length > 0 ? sourceUrls : item.sourceUrls,
    });
  }
  return changed ? next : null;
}
