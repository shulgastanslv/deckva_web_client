"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { FabricObject } from "fabric";

import { CheckIcon as Check } from "@/components/icons/check";
import { useInfinityManager } from "@/context/infinity-canvas";
import {
  isObjectPublishIncluded,
  readObjectMarkId,
  togglePublishMark,
} from "@/lib/studio/publish-marks";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

type MarkBadge = {
  key: string;
  obj: FabricObject;
  left: number;
  top: number;
  marked: boolean;
};

function sceneToScreen(
  bound: { left: number; top: number; width: number; height: number },
  vpt: readonly number[],
) {
  const zoomX = vpt[0] ?? 1;
  const zoomY = vpt[3] ?? 1;
  const panX = vpt[4] ?? 0;
  const panY = vpt[5] ?? 0;
  return {
    left: bound.left * zoomX + panX,
    top: bound.top * zoomY + panY,
    width: bound.width * zoomX,
    height: bound.height * zoomY,
  };
}

export function PublishMarkLayer() {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const isOwner = useInfinityStore((s) => s.isOwner);
  const marks = useInfinityStore((s) => s.publishMarks);
  const excluded = useInfinityStore((s) => s.publishExcluded);
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const documentEpoch = useInfinityStore((s) => s.documentEpoch);
  const [badges, setBadges] = useState<MarkBadge[]>([]);

  useEffect(() => {
    if (!manager || !isOwner) {
      setBadges([]);
      return;
    }

    let raf = 0;
    const update = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const vpt = manager.canvas.viewportTransform ?? [1, 0, 0, 1, 0, 0];
        const marked = new Set(useInfinityStore.getState().publishMarks);
        const selected = new Set(manager.getActiveObjects());
        const next: MarkBadge[] = [];
        manager.getObjects().forEach((obj, index) => {
          const id = readObjectMarkId(obj);
          const isMarked = isObjectPublishIncluded(manager, obj);
          if (!isMarked && !selected.has(obj) && !(id && marked.has(id))) return;
          if (obj.visible === false) return;
          const box = sceneToScreen(obj.getBoundingRect(), vpt);
          next.push({
            key: id ?? `sel-${index}`,
            obj,
            left: box.left + box.width,
            top: box.top,
            marked: isMarked,
          });
        });
        setBadges(next);
      });
    };

    update();
    const canvas = manager.canvas;
    canvas.on("object:moving", update);
    canvas.on("object:scaling", update);
    canvas.on("object:rotating", update);
    canvas.on("object:modified", update);
    canvas.on("object:added", update);
    canvas.on("object:removed", update);
    canvas.on("selection:created", update);
    canvas.on("selection:updated", update);
    canvas.on("selection:cleared", update);
    const unsubViewport = manager.onViewport(update);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      unsubViewport();
      canvas.off("object:moving", update);
      canvas.off("object:scaling", update);
      canvas.off("object:rotating", update);
      canvas.off("object:modified", update);
      canvas.off("object:added", update);
      canvas.off("object:removed", update);
      canvas.off("selection:created", update);
      canvas.off("selection:updated", update);
      canvas.off("selection:cleared", update);
    };
  }, [manager, isOwner, marks, excluded, selectionKind, documentEpoch]);

  if (!manager || !isOwner || badges.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {badges.map((badge) => (
        <button
          key={badge.key}
          type="button"
          aria-pressed={badge.marked}
          aria-label={badge.marked ? t("unmarkPublish") : t("markPublish")}
          title={badge.marked ? t("unmarkPublish") : t("markPublish")}
          className={cn(
            "pointer-events-auto absolute inline-flex size-6 -translate-x-1/2 -translate-y-[calc(100%+4px)] items-center justify-center rounded-md",
            badge.marked
              ? "bg-foreground text-background"
              : "bg-background text-muted-foreground hover:bg-muted/70 hover:text-foreground",
          )}
          style={{ left: badge.left, top: badge.top }}
          onPointerDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            togglePublishMark(manager, badge.obj);
          }}
        >
          <Check className="size-3.5 stroke-[1.5]" />
        </button>
      ))}
    </div>
  );
}
