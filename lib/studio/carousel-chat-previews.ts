import type { FabricObject } from "fabric";

import { captureFrameCompositeDataUrl } from "@/lib/infinity/manager/capture";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import type { InfinityManager } from "@/lib/infinity/manager/infinity-manager";
import { shrinkPublicPreview } from "@/lib/studio/public-preview";
import {
  ChatMessageKind,
  ChatMessageRole,
} from "@/lib/studio/chat-types";
import type { LocalChatMessage } from "@/lib/studio/chat-message";

function generationIdOf(obj: FabricObject): string {
  const id = (obj as { infinityGenerationId?: string }).infinityGenerationId;
  return typeof id === "string" ? id.trim() : "";
}

function isCarouselMessage(item: LocalChatMessage): boolean {
  if (item.mediaKind) return false;
  return (
    item.role === ChatMessageRole.Generation ||
    item.kind === ChatMessageKind.Media
  );
}

function alreadyComposited(urls: string[] | undefined): boolean {
  return Boolean(
    urls?.length && urls.every((url) => url.startsWith("data:image/")),
  );
}

function foundPhotoUrls(item: LocalChatMessage): string[] {
  if (item.sourceUrls?.length) return item.sourceUrls;
  if (alreadyComposited(item.previewUrls)) return [];
  return item.previewUrls ?? [];
}

/** Render the live carousel frames so chat shows the designed slides, not raw photos. */
export async function captureCarouselChatPreviews(
  manager: InfinityManager,
  groupId: string | null | undefined,
): Promise<string[]> {
  const wanted = groupId?.trim() ?? "";
  const frames = manager
    .getObjects()
    .filter((object) => isInfinityFrame(object))
    .filter((object) => !wanted || generationIdOf(object) === wanted)
    .sort((a, b) => (a.left ?? 0) - (b.left ?? 0));
  const urls: string[] = [];
  for (const frame of frames) {
    const raw = captureFrameCompositeDataUrl(manager, frame, "jpeg", 0.82);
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

export async function hydrateCarouselChatPreviews(
  manager: InfinityManager,
  messages: LocalChatMessage[],
): Promise<LocalChatMessage[] | null> {
  let changed = false;
  const next: LocalChatMessage[] = [];
  for (const item of messages) {
    if (!isCarouselMessage(item) || alreadyComposited(item.previewUrls)) {
      next.push(item);
      continue;
    }
    const groupId = item.groupId?.trim() || item.id;
    const urls = await captureCarouselChatPreviews(manager, groupId);
    if (urls.length === 0) {
      next.push(item);
      continue;
    }
    changed = true;
    const sourceUrls = foundPhotoUrls(item);
    next.push({
      ...item,
      previewUrls: urls,
      frameCount: urls.length,
      sourceUrls: sourceUrls.length > 0 ? sourceUrls : item.sourceUrls,
    });
  }
  return changed ? next : null;
}
