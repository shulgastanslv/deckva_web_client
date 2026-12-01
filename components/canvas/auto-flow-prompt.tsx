"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FabricObject } from "fabric";
import { ArrowRightIcon as ArrowRight } from "@/components/icons/arrow-right";
import { XIcon as X } from "@/components/icons/x";
import { useTranslations } from "next-intl";
import { useCanvasManager, useSlidesController } from "@/context/canvas-manager";
import { useCanvasStore } from "@/store/useCanvasStore";
import {
  isObjectOutOfBounds,
  moveObjectBoundingRectTo,
  placeObjectOnNewSlide,
  resolveAutoFlowTargets,
} from "@/lib/canvas/auto-flow";
import {
  moveSelectionToSlide,
  neighborSlideId,
  overflowSide,
} from "@/lib/canvas/move-to-slide";
import { continuationForText, writeTextPart } from "@/lib/canvas/text-continue";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import { cn } from "@/lib/utils";

type Anchor = {
  left: number;
  top: number;
  below: boolean;
};

const GAP = 10;
const BAR_H = 44;

function measureAnchor(
  canvas: { getZoom: () => number; getWidth: () => number; getHeight: () => number },
  canvasEl: HTMLElement,
  obj: FabricObject,
): Anchor | null {
  const parent = canvasEl.closest("main") ?? document.documentElement;
  const viewport = parent.getBoundingClientRect();
  const canvasRect = canvasEl.getBoundingClientRect();
  const zoom = canvas.getZoom() || 1;
  const nativeW = Math.max(1, (canvas.getWidth() || 1) / zoom);
  const nativeH = Math.max(1, (canvas.getHeight() || 1) / zoom);
  const scaleX = canvasRect.width / nativeW;
  const scaleY = canvasRect.height / nativeH;

  obj.setCoords();
  const rect = obj.getBoundingRect();
  const left = canvasRect.left + rect.left * scaleX;
  const top = canvasRect.top + rect.top * scaleY;
  const width = rect.width * scaleX;
  const height = rect.height * scaleY;
  const centerX = left + width / 2;
  const aboveTop = top - GAP;
  const fitsAbove = aboveTop - BAR_H > viewport.top + 8;

  return {
    left: centerX,
    top: fitsAbove ? aboveTop : top + height + GAP,
    below: !fitsAbove,
  };
}

/**
 * When an object leaves the slide:
 * - left/right into an existing neighbor → move there automatically
 * - otherwise (Auto Flow on) → offer to create the next slide
 */
export function AutoFlowPrompt() {
  const manager = useCanvasManager();
  const slidesController = useSlidesController();
  const autoFlowEnabled = useCanvasStore((s) => s.autoFlowEnabled);
  const autoFlowEdgeTolerance = useCanvasStore((s) => s.autoFlowEdgeTolerance);
  const autoFlowPadding = useCanvasStore((s) => s.autoFlowPadding);
  const canvasDimensions = useCanvasStore((s) => s.canvasDimensions);
  const zoom = useCanvasStore((s) => s.zoom);
  const t = useTranslations("editor.autoFlow");
  const tc = useTranslations("common");

  const [pending, setPending] = useState<FabricObject | null>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const dismissedFor = useRef<WeakSet<FabricObject>>(new WeakSet());
  const busy = useRef(false);
  const rafRef = useRef(0);

  const refreshAnchor = useCallback(() => {
    if (!manager || !pending) {
      setAnchor(null);
      return;
    }
    const canvasEl = manager.canvas.getElement() as HTMLCanvasElement | null;
    if (!canvasEl) {
      setAnchor(null);
      return;
    }
    setAnchor(measureAnchor(manager.canvas, canvasEl, pending));
  }, [manager, pending]);

  const scheduleRefresh = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      refreshAnchor();
    });
  }, [refreshAnchor]);

  useLayoutEffect(() => {
    refreshAnchor();
  }, [refreshAnchor, zoom]);

  useEffect(() => {
    if (!manager || !pending) return;
    const canvas = manager.canvas;
    canvas.on("object:moving", scheduleRefresh);
    canvas.on("object:scaling", scheduleRefresh);
    canvas.on("object:rotating", scheduleRefresh);
    const scroller = canvas.getElement()?.closest(".overflow-auto");
    scroller?.addEventListener("scroll", scheduleRefresh, { passive: true });
    window.addEventListener("resize", scheduleRefresh);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      canvas.off("object:moving", scheduleRefresh);
      canvas.off("object:scaling", scheduleRefresh);
      canvas.off("object:rotating", scheduleRefresh);
      scroller?.removeEventListener("scroll", scheduleRefresh);
      window.removeEventListener("resize", scheduleRefresh);
    };
  }, [manager, pending, scheduleRefresh]);

  useEffect(() => {
    if (!manager || !slidesController) {
      setPending(null);
      return;
    }

    const onModified = (e?: { target?: FabricObject }) => {
      const target = e?.target ?? manager.getActiveObject();
      if (!target || busy.current) return;

      const { width, height } = canvasDimensions;
      if (!isObjectOutOfBounds(target, width, height, autoFlowEdgeTolerance)) {
        dismissedFor.current.delete(target);
        setPending((prev) => (prev === target ? null : prev));
        return;
      }

      const side = overflowSide(target, width, height, autoFlowEdgeTolerance);
      if (side === "left" || side === "right") {
        const targetId = neighborSlideId(side);
        if (targetId != null) {
          setPending(null);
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
          return;
        }
      }

      if (!autoFlowEnabled) return;
      if (dismissedFor.current.has(target)) return;
      setPending(target);
    };

    manager.canvas.on("object:modified", onModified);
    return () => {
      manager.canvas.off("object:modified", onModified);
    };
  }, [
    manager,
    slidesController,
    autoFlowEnabled,
    autoFlowEdgeTolerance,
    autoFlowPadding,
    canvasDimensions,
  ]);

  if (!pending || !autoFlowEnabled || !manager || !anchor) return null;

  const flowOpts = {
    edgeTolerance: autoFlowEdgeTolerance,
    padding: autoFlowPadding,
  };
  const continuing = Boolean(
    continuationForText(
      pending,
      canvasDimensions.width,
      canvasDimensions.height,
      flowOpts,
    ),
  );

  const dismiss = () => {
    dismissedFor.current.add(pending);
    setPending(null);
  };

  const accept = async () => {
    if (!manager || !slidesController || busy.current) return;
    busy.current = true;
    try {
      const source = pending;
      setPending(null);

      const targets = resolveAutoFlowTargets(source);
      if (targets.length === 0) return;

      manager.canvas.discardActiveObject();

      const { width, height } = canvasDimensions;
      const split =
        targets.length === 1
          ? continuationForText(targets[0]!, width, height, flowOpts)
          : null;
      if (split && targets[0]) {
        const textObj = targets[0];
        const clone = await textObj.clone();
        writeTextPart(textObj, split.keptText, split.keptStyles);
        manager.canvas.requestRenderAll();
        manager.commit();

        await slidesController.add();

        writeTextPart(clone, split.restText, split.restStyles);
        moveObjectBoundingRectTo(clone, split.left, autoFlowPadding);
        manager.canvas.add(clone);
        manager.canvas.setActiveObject(clone);
        manager.canvas.requestRenderAll();
        manager.commit();
        return;
      }

      const clones = await Promise.all(targets.map((obj) => obj.clone()));

      for (const obj of targets) {
        manager.canvas.remove(obj);
      }
      manager.canvas.requestRenderAll();
      manager.commit();

      await slidesController.add();

      for (const cloned of clones) {
        placeObjectOnNewSlide(cloned, width, height, autoFlowPadding);
        manager.canvas.add(cloned);
      }
      if (clones.length === 1) {
        manager.canvas.setActiveObject(clones[0]!);
      }
      manager.canvas.requestRenderAll();
      manager.commit();
    } catch (err) {
      reportError(err, messages.errors.autoFlow);
    } finally {
      busy.current = false;
    }
  };

  return (
    <div
      className="pointer-events-none fixed z-40"
      style={{
        left: anchor.left,
        top: anchor.top,
        transform: anchor.below ? "translate(-50%, 0)" : "translate(-50%, -100%)",
      }}
    >
      <div
        className={cn(
          "pointer-events-auto flex items-center gap-0.5 rounded-md bg-background p-1",
          "border border-border/50",
        )}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => void accept()}
          className={cn(
            "inline-flex h-9 min-w-0 items-center gap-1.5 rounded-md px-3 text-[13px] font-normal",
            "text-foreground transition-colors hover:bg-muted/60",
          )}
        >
          <span className="truncate">{continuing ? t("continueOnSlide") : t("moveToSlide")}</span>
        </button>
        <button
          type="button"
          onClick={dismiss}
          title={tc("dismiss")}
          aria-label={tc("dismiss")}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
        >
          <X className="size-4 stroke-[1.5]" />
        </button>
      </div>
    </div>
  );
}
