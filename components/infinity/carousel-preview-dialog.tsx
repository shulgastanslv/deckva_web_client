"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import { useInfinityManager } from "@/context/infinity-canvas";
import {
  beginCanvasCapture,
  prepareSlideCapture,
} from "@/lib/infinity/manager/capture";
import { localizedCanvasTitle } from "@/lib/studio/canvas-title";
import {
  listCarouselGroups,
  resolvePublishCarouselGroup,
  type CarouselGroup,
} from "@/lib/studio/carousel-groups";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

type PreviewSlide = {
  id: string;
  src: string;
};

type PreviewGroup = {
  id: string;
  label: string;
  slides: PreviewSlide[];
};

function SlideImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      draggable={false}
      className={cn("select-none object-cover", className)}
    />
  );
}

function groupLabel(group: CarouselGroup, index: number, fallback: string) {
  return group.topic?.trim() || `${fallback} ${index + 1}`;
}

export function CarouselPreviewDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("infinity.phonePreview");
  const tViewer = useTranslations("studio.workViewer");
  const tc = useTranslations("common");
  const manager = useInfinityManager();
  const canvasTitle = useInfinityStore((s) => s.canvasTitle);
  const [groups, setGroups] = useState<PreviewGroup[]>([]);
  const [groupIndex, setGroupIndex] = useState(0);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);

  const title = localizedCanvasTitle(canvasTitle, tc("untitledCarousel"));
  const activeGroup = groups[Math.min(groupIndex, Math.max(groups.length - 1, 0))];
  const slides = activeGroup?.slides ?? [];
  const current = slides[Math.min(index, Math.max(slides.length - 1, 0))];

  useEffect(() => {
    if (!open) {
      setBusy(false);
      return;
    }
    setIndex(0);
    if (!manager) {
      setGroups([]);
      return;
    }
    let cancelled = false;
    setBusy(true);
    void (async () => {
      await prepareSlideCapture(manager);
      if (cancelled) return;
      const release = beginCanvasCapture(manager);
      try {
        const captureGroups = () => {
          const liveGroups = listCarouselGroups(manager);
          const next: PreviewGroup[] = [];
          for (const [liveIndex, group] of liveGroups.entries()) {
            const captured: PreviewSlide[] = [];
            for (const [slideIndex, obj] of group.slides.entries()) {
              const src = manager.captureObjectDataUrl(obj, "png");
              if (!src) continue;
              captured.push({
                id: manager.ensureObjectId(obj) || `slide-${slideIndex}`,
                src,
              });
            }
            if (captured.length === 0) continue;
            next.push({
              id: group.id,
              label: groupLabel(group, liveIndex, t("carousel")),
              slides: captured,
            });
          }
          return next;
        };
        const preferred = resolvePublishCarouselGroup(manager);
        let next = captureGroups();
        if (next.length === 0) {
          await prepareSlideCapture(manager);
          if (cancelled) return;
          next = captureGroups();
        }
        if (!cancelled) {
          setGroups(next);
          const preferredIndex = preferred
            ? next.findIndex((group) => group.id === preferred.id)
            : 0;
          setGroupIndex(preferredIndex >= 0 ? preferredIndex : 0);
          setBusy(false);
        }
      } finally {
        release();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, manager, t]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
      if (slides.length < 2) return;
      if (event.key === "ArrowLeft") {
        setIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
      if (event.key === "ArrowRight") {
        setIndex((prev) => (prev + 1) % slides.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange, slides.length]);

  const go = (delta: number) => {
    if (slides.length < 2) return;
    setIndex((prev) => (prev + delta + slides.length) % slides.length);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background text-foreground">
      <div className="flex items-center gap-2 px-3 py-2 sm:px-4">
        <p className="min-w-0 truncate text-[13px] font-normal text-muted-foreground">
          {t("previewingClean")}
        </p>
        {slides.length > 1 ? (
          <p className="ml-auto text-[12px] font-normal text-muted-foreground">
            {tViewer("slideOf", { current: index + 1, total: slides.length })}
          </p>
        ) : (
          <span className="ml-auto" />
        )}
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t("close")}
          title={t("close")}
          onClick={() => onOpenChange(false)}
        >
          <X className="size-5 stroke-[1.5]" />
        </Button>
      </div>

      {groups.length > 1 ? (
        <div className="flex gap-1.5 overflow-x-auto px-3 pb-2 sm:px-4">
          {groups.map((group, nextIndex) => (
            <button
              key={group.id}
              type="button"
              onClick={() => {
                setGroupIndex(nextIndex);
                setIndex(0);
              }}
              className={cn(
                "shrink-0 rounded-md px-2.5 py-1.5 text-[12px] font-normal",
                nextIndex === groupIndex
                  ? "bg-muted/70 text-foreground"
                  : "bg-muted/35 text-muted-foreground hover:bg-muted/50",
              )}
            >
              {group.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-12 py-4">
        {slides.length > 1 ? (
          <>
            <button
              type="button"
              aria-label={t("previousSlide")}
              title={t("previousSlide")}
              onClick={() => go(-1)}
              className="absolute top-1/2 left-3 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-foreground hover:bg-muted/40"
            >
              <ChevronLeft className="size-5 stroke-[1.5]" />
            </button>
            <button
              type="button"
              aria-label={t("nextSlide")}
              title={t("nextSlide")}
              onClick={() => go(1)}
              className="absolute top-1/2 right-3 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-foreground hover:bg-muted/40"
            >
              <ChevronRight className="size-5 stroke-[1.5]" />
            </button>
          </>
        ) : null}

        {busy ? (
          <p className="text-[13px] text-muted-foreground">{t("preparing")}</p>
        ) : !current ? (
          <p className="text-[13px] text-muted-foreground">{t("emptySlide")}</p>
        ) : (
          <div className="flex h-full w-full max-w-lg flex-col items-center justify-center gap-4">
            <h2 className="w-full truncate text-center text-[20px] font-semibold tracking-tight">
              {activeGroup?.label || title}
            </h2>
            <div className="flex min-h-0 w-full flex-1 items-center justify-center px-2 py-2">
              <SlideImage
                src={current.src}
                alt={title}
                className="max-h-full max-w-full rounded-md object-contain"
              />
            </div>
            {slides.length > 1 ? (
              <div className="flex items-center justify-center gap-1.5">
                {slides.map((slide, slideIndex) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`${slideIndex + 1} / ${slides.length}`}
                    onClick={() => setIndex(slideIndex)}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      slideIndex === index
                        ? "w-4 bg-foreground"
                        : "w-1.5 bg-muted-foreground/40",
                    )}
                  />
                ))}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
