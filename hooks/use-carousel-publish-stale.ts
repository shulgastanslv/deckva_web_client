"use client";

import { useCallback, useEffect, useState } from "react";

import { getOwnCarouselPublishState } from "@/actions/public-feed";
import { useInfinityManager } from "@/context/infinity-canvas";
import {
  carouselPublishSignature,
  readPublishedCarouselSignature,
  writePublishedCarouselSignature,
} from "@/lib/studio/carousel-publish-sync";
import { publicWorkCarouselId } from "@/lib/studio/public-work-style";
import { useBusEvent } from "@/store/events";
import { useInfinityStore } from "@/store/useInfinityStore";

/** True when a public carousel no longer matches the live canvas. */
export function useCarouselPublishStale() {
  const canvasId = useInfinityStore((s) => s.canvasId);
  const documentEpoch = useInfinityStore((s) => s.documentEpoch);
  const isPublic = useInfinityStore((s) => s.isPublic);
  const isOwner = useInfinityStore((s) => s.isOwner);
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const manager = useInfinityManager();
  const [stale, setStale] = useState(false);

  const refresh = useCallback(async () => {
    if (!canvasId || !manager || !isOwner || !isPublic || isGenerating) {
      setStale(false);
      return;
    }
    if (manager.snapshot().objects.length === 0) {
      setStale(false);
      return;
    }
    const state = await getOwnCarouselPublishState({ canvasId });
    if (!state.success || state.works.length === 0) {
      setStale(false);
      return;
    }
    const doc = manager.snapshot();
    let anyStale = false;
    for (const work of state.works) {
      const groupId = publicWorkCarouselId(work.details);
      const signature = carouselPublishSignature(doc, work.objectIds);
      const published = readPublishedCarouselSignature(canvasId, groupId);
      if (published === signature) continue;
      if (!published) {
        const canvasAt = state.canvasUpdatedAt
          ? Date.parse(state.canvasUpdatedAt)
          : 0;
        const workAt = Date.parse(work.updatedAt);
        if (!(canvasAt > workAt + 1500)) {
          writePublishedCarouselSignature(canvasId, signature, groupId);
          continue;
        }
      }
      anyStale = true;
    }
    setStale(anyStale);
  }, [canvasId, isGenerating, isOwner, isPublic, manager]);

  useEffect(() => {
    void refresh();
  }, [documentEpoch, refresh]);

  useBusEvent("canvasesChanged", () => {
    void refresh();
  });
  useBusEvent("publicFeed", () => {
    void refresh();
  });

  return { stale, refresh };
}
