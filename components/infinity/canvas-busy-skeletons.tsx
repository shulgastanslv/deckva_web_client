"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { useInfinityManager } from "@/context/infinity-canvas";
import { isInfinityFrame } from "@/lib/infinity/frame-chrome";
import { objectSceneBox } from "@/lib/infinity/frame-parent";
import { SLIDE_GAP } from "@/lib/infinity/from-slides";
import {
  formatFrameSize,
  formatUsesSlideFrames,
  parseAgentFormat,
} from "@/lib/ai/formats";
import { resolvePublishCarouselGroup } from "@/lib/studio/carousel-groups";
import { peekPublishBusy, peekPublishChat } from "@/lib/studio/pending-publish";
import { useInfinityStore } from "@/store/useInfinityStore";

type ScreenBox = {
  key: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

function sceneToScreen(
  box: { left: number; top: number; width: number; height: number },
  vpt: readonly number[],
) {
  const zoomX = vpt[0] ?? 1;
  const zoomY = vpt[3] ?? 1;
  const panX = vpt[4] ?? 0;
  const panY = vpt[5] ?? 0;
  return {
    left: box.left * zoomX + panX,
    top: box.top * zoomY + panY,
    width: box.width * zoomX,
    height: box.height * zoomY,
  };
}

function frameBoxes(manager: NonNullable<ReturnType<typeof useInfinityManager>>) {
  return manager
    .getObjects()
    .filter((object) => isInfinityFrame(object))
    .map((object) => {
      const id =
        typeof (object as { infinityObjectId?: string }).infinityObjectId ===
        "string"
          ? (object as { infinityObjectId?: string }).infinityObjectId!.trim()
          : "";
      return { id, box: objectSceneBox(object) };
    });
}

/** Gray slide placeholders while a carousel is generated, updated, or published. */
export function CanvasBusySkeletons() {
  const t = useTranslations("infinity.generate");
  const manager = useInfinityManager();
  const isGenerating = useInfinityStore((s) => s.isGenerating);
  const canvasRevealed = useInfinityStore((s) => s.canvasRevealed);
  const busyMode = useInfinityStore((s) => s.busyMode);
  const busyFormat = useInfinityStore((s) => s.busyFormat);
  const busyFrameIds = useInfinityStore((s) => s.busyFrameIds);
  const busyAppendCount = useInfinityStore((s) => s.busyAppendCount);
  const documentEpoch = useInfinityStore((s) => s.documentEpoch);
  const [boxes, setBoxes] = useState<ScreenBox[]>([]);
  const publishing = busyMode === "publish";
  const format = parseAgentFormat(busyFormat);
  const active =
    Boolean(manager) &&
    ((isGenerating &&
      canvasRevealed &&
      busyMode !== "analyze" &&
      formatUsesSlideFrames(format)) ||
      publishing);

  useEffect(() => {
    if (!active || !manager) {
      setBoxes([]);
      return;
    }

    let raf = 0;
    const measure = () => {
      const vpt = manager.canvas.viewportTransform ?? [1, 0, 0, 1, 0, 0];
      const frames = frameBoxes(manager);
      const next: ScreenBox[] = [];

      if (publishing || peekPublishBusy()) {
        const draftIds = new Set(
          peekPublishChat()?.draft.items.map((item) => item.objectId) ?? [],
        );
        const selected = manager.getActiveObjects();
        const group = resolvePublishCarouselGroup(manager);
        const slides =
          draftIds.size > 0
            ? manager.getObjects().filter((object) => {
                const id = (object as { infinityObjectId?: string })
                  .infinityObjectId;
                return typeof id === "string" && draftIds.has(id);
              })
            : selected.length > 0
              ? selected
              : (group?.slides ?? []);
        slides.forEach((slide, index) => {
          next.push({
            key: `publish-${index}`,
            ...sceneToScreen(objectSceneBox(slide), vpt),
          });
        });
      } else if (busyFrameIds.length > 0) {
        const wanted = new Set(busyFrameIds);
        frames.forEach((frame) => {
          if (!frame.id || !wanted.has(frame.id)) return;
          next.push({
            key: frame.id,
            ...sceneToScreen(frame.box, vpt),
          });
        });
      } else if (busyAppendCount > 0) {
        let right = 0;
        let top = 0;
        let seen = false;
        for (const frame of frames) {
          const edge = frame.box.left + frame.box.width;
          if (!seen || edge >= right) {
            right = edge;
            top = frame.box.top;
            seen = true;
          }
        }
        const origin = seen ? right + SLIDE_GAP : 0;
        const size = formatFrameSize(parseAgentFormat(busyFormat));
        for (let index = 0; index < busyAppendCount; index += 1) {
          next.push({
            key: `append-${index}`,
            ...sceneToScreen(
              {
                left: origin + index * (size.width + SLIDE_GAP),
                top,
                width: size.width,
                height: size.height,
              },
              vpt,
            ),
          });
        }
      }

      setBoxes(next);
    };

    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        measure();
      });
    };

    measure();
    const unsub = manager.onViewport(schedule);
    return () => {
      unsub();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [
    active,
    busyAppendCount,
    busyFormat,
    busyFrameIds,
    documentEpoch,
    manager,
    publishing,
  ]);

  if (!active || boxes.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {boxes.map((box) => (
        <div
          key={box.key}
          className="absolute bg-muted dark:bg-muted/80"
          style={{
            left: box.left,
            top: box.top,
            width: box.width,
            height: box.height,
          }}
        >
          <span className="absolute bottom-[8%] left-1/2 -translate-x-1/2 rounded-full bg-muted-foreground/45 px-3 py-1 text-[12px] font-normal text-background dark:bg-muted-foreground/55">
            {t("skeletonGenerating")}
          </span>
        </div>
      ))}
    </div>
  );
}
