import type { FabricObject } from "fabric";

import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { FRAME_H } from "@/lib/infinity/types";
import { SLIDE_GAP } from "@/lib/infinity/from-slides";
import type { InfinityManager } from "@/lib/infinity/manager";
import {
  generationGroupId,
  generationIdOf,
} from "@/lib/infinity/merge-generated-frames";
import type { GenerationHistoryItem } from "@/lib/infinity/types";
import { toCatalogAiStyleId } from "@/lib/studio/style-keys";
import { publicWorkCarouselId } from "@/lib/studio/public-work-style";

export {
  composePublishDetails,
  publicWorkCarouselId,
} from "@/lib/studio/public-work-style";

export type CarouselGroup = {
  id: string;
  generationId: string | null;
  slides: FabricObject[];
  style: string | null;
  topic: string | null;
};

type SlideMeta = {
  infinityObjectId?: string;
  infinityFrameId?: string;
  infinityGenerationId?: string;
  infinityFrameBgSrc?: string;
  infinitySkeleton?: boolean;
  left?: number;
  top?: number;
  type?: string;
};

function isPublishImage(object: { type?: string }) {
  return object.type === "image" || object.type === "Image";
}

function sortSlides<T extends { top?: number; left?: number }>(objects: T[]) {
  return objects.slice().sort((a, b) => {
    const top = (a.top ?? 0) - (b.top ?? 0);
    if (Math.abs(top) > 8) return top;
    return (a.left ?? 0) - (b.left ?? 0);
  });
}

function frameHasSlideContent(manager: InfinityManager, frame: FabricObject) {
  const meta = frame as SlideMeta;
  if (meta.infinitySkeleton) return false;
  if (typeof meta.infinityFrameBgSrc === "string" && meta.infinityFrameBgSrc.trim()) {
    return true;
  }
  const id =
    typeof meta.infinityObjectId === "string" ? meta.infinityObjectId.trim() : "";
  if (!id) return false;
  return manager.getObjects().some((object) => {
    const child = object as SlideMeta;
    return child.infinityFrameId === id;
  });
}

/** Frames are slides when the board has them; otherwise canvas images form the carousel. */
export function listCarouselSlideObjects(manager: InfinityManager) {
  const objects = manager.getObjects();
  const frames = objects.filter((obj) => isInfinityFrame(obj));
  if (frames.length > 0) return sortSlides(frames);
  return sortSlides(objects.filter((obj) => isPublishImage(obj)));
}

export function publishableCarouselSlides(manager: InfinityManager) {
  const slides = listCarouselSlideObjects(manager);
  const frames = slides.filter((object) => isInfinityFrame(object));
  if (frames.length === 0) return slides;
  const filled = frames.filter((frame) => frameHasSlideContent(manager, frame));
  return filled.length > 0 ? filled : frames;
}

export function normalizePublishStyle(style: string | null | undefined) {
  const catalog = toCatalogAiStyleId(style);
  if (catalog) return catalog;
  const trimmed = style?.trim();
  return trimmed ? trimmed : null;
}

function historyForGroup(
  history: GenerationHistoryItem[],
  groupId: string | null,
) {
  if (!groupId) return null;
  return (
    history.find((item) => generationGroupId(item) === groupId) ?? null
  );
}

function clusterUntagged(slides: FabricObject[]) {
  const groups: FabricObject[][] = [];
  for (const slide of sortSlides(slides)) {
    const current = groups[groups.length - 1];
    const prev = current?.[current.length - 1] as SlideMeta | undefined;
    const next = slide as SlideMeta;
    if (!current || !prev) {
      groups.push([slide]);
      continue;
    }
    const rowBreak = Math.abs((next.top ?? 0) - (prev.top ?? 0)) > FRAME_H * 0.35;
    const gap = (next.left ?? 0) - (prev.left ?? 0);
    if (rowBreak || gap > SLIDE_GAP * 2.2) groups.push([slide]);
    else current.push(slide);
  }
  return groups;
}

function styleAndTopic(
  generationId: string | null,
  slides: FabricObject[],
  history: GenerationHistoryItem[],
  manager: InfinityManager,
) {
  const direct = historyForGroup(history, generationId);
  if (direct) {
    return {
      style: normalizePublishStyle(direct.style),
      topic: direct.topic?.trim() || null,
    };
  }
  if (generationId || history.length === 0) {
    return { style: null, topic: null };
  }
  const last = history[0];
  const lastKey = generationGroupId(last);
  if (!last || !lastKey) return { style: null, topic: null };
  const tagged = publishableCarouselSlides(manager).filter(
    (slide) => generationIdOf(slide as unknown as Record<string, unknown>) === lastKey,
  );
  if (tagged.length > 0) return { style: null, topic: null };
  const count = Math.max(0, last.frameCount ?? 0);
  if (count > 0 && slides.length !== count && slides.length < count) {
    return { style: null, topic: null };
  }
  return {
    style: normalizePublishStyle(last.style),
    topic: last.topic?.trim() || null,
  };
}

/** Implicit carousel groups: one generation id, then spatial clusters for handmade slides. */
export function listCarouselGroups(manager: InfinityManager): CarouselGroup[] {
  const slides = publishableCarouselSlides(manager);
  const history = manager.getGenerationHistory();
  const tagged = new Map<string, FabricObject[]>();
  const untagged: FabricObject[] = [];

  for (const slide of slides) {
    const generationId = generationIdOf(
      slide as unknown as Record<string, unknown>,
    );
    if (!generationId) {
      untagged.push(slide);
      continue;
    }
    const bucket = tagged.get(generationId) ?? [];
    bucket.push(slide);
    tagged.set(generationId, bucket);
  }

  const groups: CarouselGroup[] = [];
  for (const [generationId, members] of tagged) {
    const sorted = sortSlides(members);
    const look = styleAndTopic(generationId, sorted, history, manager);
    groups.push({
      id: generationId,
      generationId,
      slides: sorted,
      style: look.style,
      topic: look.topic,
    });
  }

  clusterUntagged(untagged).forEach((members, index) => {
    const look = styleAndTopic(null, members, history, manager);
    const first = members[0] as SlideMeta | undefined;
    const seed =
      typeof first?.infinityObjectId === "string" && first.infinityObjectId.trim()
        ? first.infinityObjectId.trim()
        : String(index);
    groups.push({
      id: `local:${seed}`,
      generationId: null,
      slides: members,
      style: look.style,
      topic: look.topic,
    });
  });

  return groups.sort((a, b) => {
    const leftA = (a.slides[0] as SlideMeta | undefined)?.left ?? 0;
    const leftB = (b.slides[0] as SlideMeta | undefined)?.left ?? 0;
    return leftA - leftB;
  });
}

function selectedSlideSet(manager: InfinityManager) {
  const active = manager.getActiveObjects();
  const slides = new Set<FabricObject>();
  const frames = manager.getObjects().filter((obj) => isInfinityFrame(obj));
  for (const object of active) {
    if (isInfinityFrame(object) || isPublishImage(object)) {
      slides.add(object);
      continue;
    }
    const frameId = (object as SlideMeta).infinityFrameId;
    if (!frameId) continue;
    const frame = frames.find(
      (item) => (item as SlideMeta).infinityObjectId === frameId,
    );
    if (frame) slides.add(frame);
  }
  return slides;
}

/** Selection wins; otherwise the latest generated carousel, then the rightmost group. */
export function resolvePublishCarouselGroup(
  manager: InfinityManager,
): CarouselGroup | null {
  const groups = listCarouselGroups(manager);
  if (groups.length === 0) return null;

  const selected = selectedSlideSet(manager);
  if (selected.size > 0) {
    let best: CarouselGroup | null = null;
    let bestCount = 0;
    for (const group of groups) {
      const count = group.slides.filter((slide) => selected.has(slide)).length;
      if (count > bestCount) {
        best = group;
        bestCount = count;
      }
    }
    if (best) return best;
  }

  const latestKey = generationGroupId(manager.getGenerationHistory()[0]);
  if (latestKey) {
    const latest = groups.find((group) => group.generationId === latestKey);
    if (latest) return latest;
  }

  return groups[groups.length - 1] ?? null;
}

/** Published work belongs to the group with the same generation id, then overlapping slides. */
export function carouselGroupForWork(
  manager: InfinityManager,
  work: { details?: string | null; objectIds: string[] },
): CarouselGroup | null {
  const groups = listCarouselGroups(manager);
  if (groups.length === 0) return null;
  const groupId = publicWorkCarouselId(work.details);
  if (groupId) {
    const match = groups.find((group) => group.generationId === groupId);
    if (match) return match;
  }
  const wanted = new Set(work.objectIds.filter(Boolean));
  if (wanted.size === 0) return null;
  let best: CarouselGroup | null = null;
  let bestCount = 0;
  for (const group of groups) {
    const count = group.slides.filter((slide) => {
      const id = (slide as SlideMeta).infinityObjectId;
      return typeof id === "string" && wanted.has(id);
    }).length;
    if (count > bestCount) {
      best = group;
      bestCount = count;
    }
  }
  return bestCount > 0 ? best : null;
}

export function carouselGroupFromSlides(
  manager: InfinityManager,
  slides: FabricObject[],
): CarouselGroup | null {
  if (slides.length === 0) return null;
  const groups = listCarouselGroups(manager);
  let best: CarouselGroup | null = null;
  let bestCount = 0;
  const wanted = new Set(slides);
  for (const group of groups) {
    const count = group.slides.filter((slide) => wanted.has(slide)).length;
    if (count > bestCount) {
      best = group;
      bestCount = count;
    }
  }
  return best;
}
