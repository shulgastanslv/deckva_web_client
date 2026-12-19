"use client";

import { useEffect, useState } from "react";

import { useInfinityManager } from "@/context/infinity-canvas";
import {
  snapshotSelectedObject,
  type SelectedCanvasObject,
} from "@/lib/infinity/selected-object";
import {
  readObjectsPublicState,
  readSelectionPublicState,
} from "@/lib/studio/publish-selection";
import { useBusEvent } from "@/store/events";
import { useInfinityStore } from "@/store/useInfinityStore";

export function useSelectedObject(): SelectedCanvasObject | null {
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const documentEpoch = useInfinityStore((s) => s.documentEpoch);
  const canvasId = useInfinityStore((s) => s.canvasId);
  const [feedEpoch, setFeedEpoch] = useState(0);
  const [selected, setSelected] = useState<SelectedCanvasObject | null>(null);

  useBusEvent("publicFeed", () => {
    setFeedEpoch((epoch) => epoch + 1);
  });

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
      const objectIds =
        snap.kind === "multi"
          ? manager
              .getActiveObjects()
              .map((object) => manager.ensureObjectId(object))
              .filter((id): id is string => Boolean(id))
          : objectId
            ? [objectId]
            : [];
      const read =
        snap.kind === "multi"
          ? readObjectsPublicState(canvasId, objectIds)
          : readSelectionPublicState(canvasId, objectId);
      void read.then((isPublic) => {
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
