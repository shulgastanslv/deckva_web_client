import type { InfinityManager } from "@/lib/infinity/manager";
import { frameIdOf } from "@/lib/infinity/apply-across-slides";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import {
  generationGroupId,
  generationIdOf,
  lastGenerationFrameIds,
} from "@/lib/infinity/merge-generated-frames";
import type { LocalChatMessage } from "@/lib/studio/chat-message";
import { ChatMessageRole } from "@/lib/studio/chat-types";

const NEW_CAROUSEL_RE =
  /(нов(ая|ую|ый)\s+карусел|ещ[её]\s+одн|another carousel|new carousel|карусел[ьи]\s+про|carousel about|зрабі\s+карусел)/i;

const REVISION_RE =
  /^(сделай|измени|поменяй|замени|убери|добавь|перепиши|переоформи|сократи|осветли|затемни|сделайте|make|change|replace|restyle|rewrite|shorten|update)\b/i;

const REVISION_HINT_RE =
  /(светл|темн|цвет|короче|шрифт|фон|палитр|выделен|этот слайд|эту карусел|lighter|darker|color|recolor|selected)/i;

/** A new subject or an explicit extra carousel, not an edit of what is already on the board. */
export function isNewCarouselRequest(text: string) {
  const value = text.trim();
  if (!value) return false;
  if (NEW_CAROUSEL_RE.test(value)) return true;
  return !isRevisionRequest(value);
}

/** Short edit of the current selection or the last carousel. */
export function isRevisionRequest(text: string) {
  const value = text.trim();
  if (!value || NEW_CAROUSEL_RE.test(value)) return false;
  if (/карусел|carousel/i.test(value) && !/(этот|эту|выделен|this|selected)/i.test(value)) {
    return false;
  }
  return REVISION_RE.test(value) || REVISION_HINT_RE.test(value);
}

function frameLeft(manager: InfinityManager, frameId: string) {
  const frame = manager.getObjects().find((object) => {
    if (!isInfinityFrame(object)) return false;
    return frameIdOf(object) === frameId;
  });
  return typeof frame?.left === "number" ? frame.left : 0;
}

/** Frames covered by the current selection, including a child object inside a slide. */
export function selectedFrameIds(manager: InfinityManager) {
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const object of manager.getActiveObjects()) {
    const id = frameIdOf(object);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    ids.push(id);
  }
  return ids.sort((a, b) => frameLeft(manager, a) - frameLeft(manager, b));
}

export function lastCarouselFrameIds(manager: InfinityManager) {
  return [...lastGenerationFrameIds(manager.snapshot())];
}

export function topicForFrameIds(
  manager: InfinityManager,
  frameIds: string[],
  messages: LocalChatMessage[],
) {
  const wanted = new Set(frameIds);
  const doc = manager.snapshot();
  let groupId: string | null = null;
  for (const obj of doc.objects) {
    const id =
      typeof obj.infinityObjectId === "string" ? obj.infinityObjectId.trim() : "";
    if (!id || !wanted.has(id)) continue;
    groupId = generationIdOf(obj);
    if (groupId) break;
  }
  if (groupId) {
    const item = manager
      .getGenerationHistory()
      .find((entry) => generationGroupId(entry) === groupId);
    const topic = item?.topic?.trim();
    if (topic) return topic;
  }
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message?.role !== ChatMessageRole.Generation) continue;
    const topic = message.topic?.trim();
    if (topic) return topic;
  }
  return "";
}
