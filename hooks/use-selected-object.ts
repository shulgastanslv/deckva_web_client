"use client";

import { useEffect, useState } from "react";

import { useInfinityManager } from "@/context/infinity-canvas";
import {
  snapshotSelectedObject,
  type SelectedCanvasObject,
} from "@/lib/infinity/selected-object";
import { readSelectionPublicState } from "@/lib/studio/publish-selection";
import { useInfinityStore } from "@/store/useInfinityStore";

export const PUBLIC_FEED_EVENT = "deckva-public-feed";

/** Live canvas selection for chat: kind, role, text, and apply-across availability. */
export function useSelectedObject(): SelectedCanvasObject | null {
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const documentEpoch = useInfinityStore((s) => s.documentEpoch);
  const canvasId = useInfinityStore((s) => s.canvasId);
  const [selected, setSelected] = useState<SelectedCanvasObject | null>(null);
  const [feedEpoch, setFeedEpoch] = useState(0);

  useEffect(() => {
    const onFeed = () => setFeedEpoch((n) => n + 1);
    window.addEventListener(PUBLIC_FEED_EVENT, onFeed);
    return () => window.removeEventListener(PUBLIC_FEED_EVENT, onFeed);
  }, []);

  useEffect(() => {
    if (!manager) {
      setSelected(null);
      return;
    }
    let cancelled = false;
    const sync = () => {
      const snap = snapshotSelectedObject(manager);
      setSelected(snap);
      if (!snap) return;
      const objectId = snap.id;
      void readSelectionPublicState(canvasId, objectId).then((isPublic) => {
        if (cancelled) return;
        setSelected((prev) =>
          prev && prev.id === objectId ? { ...prev, isPublic } : prev,
        );
      });
    };
    sync();
    const unsub = manager.onSelection(sync);
    return () => {
      cancelled = true;
      unsub();
    };
  }, [manager, selectionKind, documentEpoch, canvasId, feedEpoch]);

  return selected;
}
