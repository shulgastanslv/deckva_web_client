"use client";

import { useEffect, useState } from "react";

import { useInfinityManager } from "@/context/infinity-canvas";
import {
  snapshotSelectedObject,
  type SelectedCanvasObject,
} from "@/lib/infinity/selected-object";
import { useInfinityStore } from "@/store/useInfinityStore";

/** Live canvas selection for chat: kind, role, text, and apply-across availability. */
export function useSelectedObject(): SelectedCanvasObject | null {
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const documentEpoch = useInfinityStore((s) => s.documentEpoch);
  const [selected, setSelected] = useState<SelectedCanvasObject | null>(null);

  useEffect(() => {
    if (!manager) {
      setSelected(null);
      return;
    }
    const sync = () => {
      setSelected(snapshotSelectedObject(manager));
    };
    sync();
    return manager.onSelection(sync);
  }, [manager, selectionKind, documentEpoch]);

  return selected;
}
