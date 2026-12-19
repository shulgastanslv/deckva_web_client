"use client";

import { useEffect, useState } from "react";

import { useInfinityManager } from "@/context/infinity-canvas";
import { useInfinityStore } from "@/store/useInfinityStore";

type SelectionAnchor = {
  x: number;
  top: number;
  bottom: number;
};

/** Scene → CSS pixels over the canvas element (accounts for zoom/pan). */
function sceneBoundsToScreen(
  bound: { left: number; top: number; width: number; height: number },
  vpt: readonly number[],
) {
  const zoomX = vpt[0] ?? 1;
  const zoomY = vpt[3] ?? 1;
  const panX = vpt[4] ?? 0;
  const panY = vpt[5] ?? 0;
  const left = bound.left * zoomX + panX;
  const top = bound.top * zoomY + panY;
  const width = bound.width * zoomX;
  const height = bound.height * zoomY;
  return { left, top, width, height };
}

export function useSelectionAnchor(enabled: boolean): SelectionAnchor | null {
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [anchor, setAnchor] = useState<SelectionAnchor | null>(null);

  useEffect(() => {
    if (!enabled || !manager) {
      setAnchor(null);
      return;
    }

    let raf = 0;
    const update = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const obj = manager.getActiveObject();
        if (!obj) {
          setAnchor(null);
          return;
        }
        // Fabric getBoundingRect is scene-space; overlay needs viewport pixels.
        const bound = sceneBoundsToScreen(
          obj.getBoundingRect(),
          manager.canvas.viewportTransform ?? [1, 0, 0, 1, 0, 0],
        );
        setAnchor({
          x: bound.left + bound.width / 2,
          top: bound.top,
          bottom: bound.top + bound.height,
        });
      });
    };

    update();
    const canvas = manager.canvas;
    canvas.on("object:moving", update);
    canvas.on("object:scaling", update);
    canvas.on("object:rotating", update);
    canvas.on("object:modified", update);
    canvas.on("object:skewing", update);
    canvas.on("selection:created", update);
    canvas.on("selection:updated", update);
    canvas.on("selection:cleared", update);
    // Viewport changes (wheel zoom / pan) — no React store subscription.
    const onViewport = () => update();
    const unsubViewport = manager.onViewport(onViewport);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      unsubViewport();
      canvas.off("object:moving", update);
      canvas.off("object:scaling", update);
      canvas.off("object:rotating", update);
      canvas.off("object:modified", update);
      canvas.off("object:skewing", update);
      canvas.off("selection:created", update);
      canvas.off("selection:updated", update);
      canvas.off("selection:cleared", update);
    };
  }, [enabled, manager, selectionKind]);

  return anchor;
}
