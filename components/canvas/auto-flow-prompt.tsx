"use client";

import { useEffect, useRef } from "react";
import type { FabricObject } from "fabric";
import { useCanvasManager, useSlidesController } from "@/context/canvas-manager";
import { useCanvasStore } from "@/store/useCanvasStore";
import { isObjectOutOfBounds } from "@/lib/canvas/auto-flow";
import {
  moveSelectionToSlide,
  neighborSlideId,
  overflowSide,
} from "@/lib/canvas/move-to-slide";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";

/**
 * When an object leaves the slide left/right into an existing neighbor,
 * move it there automatically. No floating prompt.
 */
export function AutoFlowPrompt() {
  const manager = useCanvasManager();
  const slidesController = useSlidesController();
  const autoFlowEdgeTolerance = useCanvasStore((s) => s.autoFlowEdgeTolerance);
  const autoFlowPadding = useCanvasStore((s) => s.autoFlowPadding);
  const canvasDimensions = useCanvasStore((s) => s.canvasDimensions);
  const busy = useRef(false);

  useEffect(() => {
    if (!manager || !slidesController) return;

    const onModified = (e?: { target?: FabricObject }) => {
      const target = e?.target ?? manager.getActiveObject();
      if (!target || busy.current) return;

      const { width, height } = canvasDimensions;
      if (!isObjectOutOfBounds(target, width, height, autoFlowEdgeTolerance)) {
        return;
      }

      const side = overflowSide(target, width, height, autoFlowEdgeTolerance);
      if (side !== "left" && side !== "right") return;
      const targetId = neighborSlideId(side);
      if (targetId == null) return;

      busy.current = true;
      void moveSelectionToSlide({
        manager,
        slides: slidesController,
        targetId,
        fromSide: side,
        padding: autoFlowPadding,
      })
        .catch((err) => reportError(err, messages.errors.autoFlow))
        .finally(() => {
          busy.current = false;
        });
    };

    manager.canvas.on("object:modified", onModified);
    return () => {
      manager.canvas.off("object:modified", onModified);
    };
  }, [
    manager,
    slidesController,
    autoFlowEdgeTolerance,
    autoFlowPadding,
    canvasDimensions,
  ]);

  return null;
}
