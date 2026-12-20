"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";

import type { PublicFeedItem } from "@/actions/public-feed";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { DownloadIcon as Download } from "@/components/icons/download";
import { ExpandIcon as Expand } from "@/components/icons/expand";
import { FlipHorizontalIcon as FlipHorizontal } from "@/components/icons/flip-horizontal";
import { XIcon as X } from "@/components/icons/x";
import { ZoomInIcon as ZoomIn } from "@/components/icons/zoom-in";
import { ZoomOutIcon as ZoomOut } from "@/components/icons/zoom-out";
import { PublicWorkMedia } from "@/components/studio/public-work-media";
import { cn } from "@/lib/utils";

const ZOOM_MIN = 0.5;
const ZOOM_MAX = 3;
const ZOOM_STEP = 0.25;

function workSlides(work: PublicFeedItem) {
  const srcs =
    work.itemPreviewSrcs?.length > 0 ? work.itemPreviewSrcs : [work.previewSrc];
  return srcs.map((previewSrc, index) => ({
    id: `${work.id}:${index}`,
    previewSrc,
    mediaSrc:
      work.itemMediaSrcs?.[index] ?? (index === 0 ? work.mediaSrc : undefined),
  }));
}

function clampZoom(value: number) {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(value * 100) / 100));
}

async function downloadPreview(src: string, filename: string) {
  try {
    const response = await fetch(src);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  } catch {
    const link = document.createElement("a");
    link.href = src;
    link.download = filename;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.click();
  }
}

export function PublicWorkLightbox({
  item,
  open,
  slideIndex,
  onSlideIndex,
  onClose,
}: {
  item: PublicFeedItem;
  open: boolean;
  slideIndex: number;
  onSlideIndex: (index: number) => void;
  onClose: () => void;
}) {
  const t = useTranslations("studio.workViewer");
  const tCommon = useTranslations("common");
  const [zoom, setZoom] = useState(1);
  const [flipTurns, setFlipTurns] = useState(0);
  const [mounted, setMounted] = useState(false);
  const slides = useMemo(() => workSlides(item), [item]);
  const safeIndex = Math.min(slideIndex, Math.max(slides.length - 1, 0));
  const current = slides[safeIndex];
  const manySlides = slides.length > 1;
  const ratio =
    item.width && item.height && item.width > 2 && item.height > 2
      ? item.width / item.height
      : item.kind === "asset"
        ? 1
        : item.kind === "video"
          ? 9 / 16
          : 3 / 4;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setZoom(1);
    setFlipTurns(0);
  }, [open, item.id, item.kind, safeIndex]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" && manySlides) {
        onSlideIndex((safeIndex - 1 + slides.length) % slides.length);
      }
      if (event.key === "ArrowRight" && manySlides) {
        onSlideIndex((safeIndex + 1) % slides.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [manySlides, onSlideIndex, open, safeIndex, slides.length]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="pointer-events-auto fixed inset-0 z-[80] bg-black/75 supports-backdrop-filter:backdrop-blur-sm"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        const node = event.target;
        if (!(node instanceof HTMLElement)) return;
        if (node.closest("button, [data-lightbox-stage]")) return;
        onClose();
      }}
    >
      <button
        type="button"
        aria-label={t("close")}
        onClick={onClose}
        className="absolute top-3 right-3 z-20 inline-flex size-9 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white"
      >
        <X className="size-5 stroke-[1.5]" />
      </button>

      {manySlides ? (
        <>
          <button
            type="button"
            aria-label={t("previousSlide")}
            onClick={() =>
              onSlideIndex((safeIndex - 1 + slides.length) % slides.length)
            }
            className="absolute top-1/2 left-3 z-20 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-5"
          >
            <ChevronLeft className="size-5 stroke-[1.5]" />
          </button>
          <button
            type="button"
            aria-label={t("nextSlide")}
            onClick={() => onSlideIndex((safeIndex + 1) % slides.length)}
            className="absolute top-1/2 right-3 z-20 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-5"
          >
            <ChevronRight className="size-5 stroke-[1.5]" />
          </button>
        </>
      ) : null}

      <div className="flex h-full items-center justify-center overflow-hidden px-14 py-16 [perspective:1400px] sm:px-20">
        {current ? (
          <div
            className="flex max-h-full max-w-full items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{
              transform: `scale(${zoom}) rotateY(${flipTurns * 180}deg)`,
              transformStyle: "preserve-3d",
              backfaceVisibility: "visible",
            }}
          >
            <div
              data-lightbox-stage=""
              className="w-auto max-h-[min(78dvh,52rem)] max-w-[min(100%,42rem)] shrink-0"
              style={{
                aspectRatio: String(ratio),
                height: "min(78dvh, 52rem)",
                width: "auto",
              }}
            >
              <PublicWorkMedia
                src={current.previewSrc}
                mediaSrc={current.mediaSrc}
                playback={current.mediaSrc ? "viewer" : "still"}
                alt={item.title}
                objectFit="contain"
                className="size-full bg-transparent"
                imgClassName="absolute inset-0"
              />
            </div>
          </div>
        ) : null}
      </div>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex flex-col items-center gap-3 px-4"
        onClick={(event) => event.stopPropagation()}
      >
        {manySlides ? (
          <p className="text-[13px] font-normal text-white/80">
            {t("slideOf", { current: safeIndex + 1, total: slides.length })}
          </p>
        ) : (
          <p className="text-[13px] font-normal text-white/80">
            {t("slideOf", { current: 1, total: 1 })}
          </p>
        )}

        <div className="pointer-events-auto flex items-center gap-0.5 rounded-md bg-black/55 px-1 py-1">
          <LightboxAction
            label={t("zoomOut")}
            onClick={() => setZoom((value) => clampZoom(value - ZOOM_STEP))}
          >
            <ZoomOut className="size-5 stroke-[1.5]" />
          </LightboxAction>
          <LightboxAction
            label={t("zoomIn")}
            onClick={() => setZoom((value) => clampZoom(value + ZOOM_STEP))}
          >
            <ZoomIn className="size-5 stroke-[1.5]" />
          </LightboxAction>
          <LightboxAction
            label={t("zoomReset")}
            onClick={() => {
              setZoom(1);
              setFlipTurns(0);
            }}
          >
            <Expand className="size-5 stroke-[1.5]" />
          </LightboxAction>
          <LightboxAction
            label={t("flip")}
            onClick={() => setFlipTurns((value) => value + 1)}
          >
            <FlipHorizontal className="size-5 stroke-[1.5]" />
          </LightboxAction>
          <LightboxAction
            label={tCommon("download")}
            onClick={() => {
              if (!current) return;
              void downloadPreview(
                current.mediaSrc ?? current.previewSrc,
                `${item.title || "work"}-${safeIndex + 1}.${current.mediaSrc ? "webm" : "png"}`,
              );
            }}
          >
            <Download className="size-5 stroke-[1.5]" />
          </LightboxAction>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function LightboxAction({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white",
      )}
    >
      {children}
    </button>
  );
}
