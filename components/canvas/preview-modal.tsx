"use client";

import React, { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { XIcon as X } from "@/components/icons/x";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { useCanvasStore } from "@/store/useCanvasStore";
import { useSlidesController } from "@/context/canvas-manager";
import { Canvas as FabricCanvas } from "fabric";
import { withRemoteImageCors } from "@/lib/canvas/image-cors";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import {
  SOCIAL_PREVIEW_NETWORKS,
  SocialPhonePreview,
  type SocialPreviewNetwork,
} from "@/components/canvas/social-phone-preview";

interface PreviewModalProps {
  open: boolean;
  initialSlideId: number;
  /** Opens on slides (carousel) or phone mockup. */
  initialView?: "slides" | "phone";
  onClose: () => void;
  /** Extra classes for the fullscreen shell (e.g. z-index above dialogs). */
  className?: string;
  /** Short label for the current flow, shown in the header (e.g. publish step). */
  stepLabel?: string;
  /** Optional OK / Cancel bar for confirm flows (e.g. publish). */
  confirm?: {
    onConfirm: () => void;
    confirmLabel: string;
    cancelLabel: string;
    confirming?: boolean;
    disabled?: boolean;
  };
}

interface SlideSnapshot {
  id: number;
  /** High-res image for the main stage */
  preview: string | null;
  /** Compact image for the filmstrip */
  thumbnail: string | null;
  loading: boolean;
}

/** Target long-edge for the main preview (~retina-friendly on ~860px stage). */
const PREVIEW_LONG_EDGE = 1600;
const THUMB_LONG_EDGE = 280;

export function PreviewModal({
  open,
  initialSlideId,
  initialView = "slides",
  onClose,
  className,
  stepLabel,
  confirm,
}: PreviewModalProps) {
  const t = useTranslations("editor.preview");
  const slides = useCanvasStore((s) => s.slides);
  const canvasDimensions = useCanvasStore((s) => s.canvasDimensions);
  const projectTitle = useCanvasStore((s) => s.projectTitle);
  const updateSlideThumbnail = useCanvasStore((s) => s.updateSlideThumbnail);

  const slidesController = useSlidesController();

  const [activeId, setActiveId] = useState(initialSlideId);
  const [snapshots, setSnapshots] = useState<SlideSnapshot[]>([]);
  const [rendering, setRendering] = useState(false);
  const [view, setView] = useState<"slides" | "phone">(initialView);
  const [network, setNetwork] = useState<SocialPreviewNetwork>("instagram");
  // Stories / Clean were removed from the picker — keep a safe active network.
  const phoneNetwork =
    network === "instagram" || network === "threads" ? network : "instagram";

  const renderGenRef = useRef(0);
  const offscreenRef = useRef<FabricCanvas | null>(null);

  const slideIds = slides.map((s) => s.id);
  const activeIdx = Math.max(0, slideIds.indexOf(activeId));
  const aspectRatio = canvasDimensions.width / canvasDimensions.height;
  const canvasWidth = canvasDimensions.width;
  const canvasHeight = canvasDimensions.height;
  const author =
    projectTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "")
      .slice(0, 18) || "deckva";

  // Keep view in sync without restarting the offscreen Fabric render pass.
  useEffect(() => {
    if (!open) return;
    setView(initialView);
    setActiveId(initialSlideId);
  }, [open, initialView, initialSlideId]);

  useEffect(() => {
    if (!open) return;

    const gen = ++renderGenRef.current;
    const alive = () =>
      renderGenRef.current === gen && offscreenRef.current !== null;

    slidesController?.saveCurrent();

    const freshSlides = useCanvasStore.getState().slides;
    const longEdge = Math.max(canvasWidth, canvasHeight);

    setSnapshots(
      freshSlides.map((s) => ({
        id: s.id,
        preview: null,
        thumbnail: s.thumbnail ?? null,
        loading: !!s.canvasJSON,
      })),
    );

    if (freshSlides.length === 0) return;

    setRendering(true);

    const offscreenEl = document.createElement("canvas");
    offscreenEl.width = canvasWidth;
    offscreenEl.height = canvasHeight;

    const offscreenCanvas = new FabricCanvas(offscreenEl, {
      width: canvasWidth,
      height: canvasHeight,
      renderOnAddRemove: false,
      enableRetinaScaling: false,
    });
    offscreenRef.current = offscreenCanvas;

    const previewMultiplier = Math.min(2, PREVIEW_LONG_EDGE / longEdge);
    const thumbMultiplier = Math.min(1, THUMB_LONG_EDGE / longEdge);

    (async () => {
      for (const slide of freshSlides) {
        if (!alive()) break;
        if (!slide.canvasJSON) {
          if (alive()) {
            setSnapshots((prev) =>
              prev.map((s) => (s.id === slide.id ? { ...s, loading: false } : s)),
            );
          }
          continue;
        }

        try {
          await offscreenCanvas.loadFromJSON(withRemoteImageCors(slide.canvasJSON));
          // Strict Mode / reopen can dispose mid-await — never touch a dead canvas.
          if (!alive() || offscreenRef.current !== offscreenCanvas) break;

          if (!offscreenCanvas.backgroundColor) {
            offscreenCanvas.backgroundColor = "#ffffff";
          }
          offscreenCanvas.requestRenderAll();

          const previewURL = offscreenCanvas.toDataURL({
            format: "jpeg",
            multiplier: previewMultiplier,
            quality: 0.92,
          });

          const thumbURL = offscreenCanvas.toDataURL({
            format: "jpeg",
            multiplier: thumbMultiplier,
            quality: 0.72,
          });

          if (!alive()) break;

          updateSlideThumbnail(slide.id, thumbURL);
          setSnapshots((prev) =>
            prev.map((s) =>
              s.id === slide.id
                ? { ...s, preview: previewURL, thumbnail: thumbURL, loading: false }
                : s,
            ),
          );
        } catch (error) {
          if (!alive()) break;
          reportError(error, messages.errors.renderSlide);
          setSnapshots((prev) =>
            prev.map((s) => (s.id === slide.id ? { ...s, loading: false } : s)),
          );
        }
      }

      if (offscreenRef.current === offscreenCanvas) {
        try {
          void offscreenCanvas.dispose();
        } catch {
          // ignore dispose races
        }
        offscreenRef.current = null;
      }
      if (renderGenRef.current === gen) setRendering(false);
    })();

    return () => {
      renderGenRef.current += 1;
      if (offscreenRef.current === offscreenCanvas) {
        try {
          void offscreenCanvas.dispose();
        } catch {
          // ignore dispose races
        }
        offscreenRef.current = null;
      }
    };
  }, [
    open,
    slidesController,
    initialSlideId,
    canvasWidth,
    canvasHeight,
    updateSlideThumbnail,
    // Re-render when slide set changes while the modal is open.
    slideIds.join(","),
  ]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        e.stopPropagation();
        setActiveId((id) => {
          const i = slideIds.indexOf(id);
          return slideIds[Math.min(slideIds.length - 1, i + 1)] ?? id;
        });
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        e.stopPropagation();
        setActiveId((id) => {
          const i = slideIds.indexOf(id);
          return slideIds[Math.max(0, i - 1)] ?? id;
        });
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };

    // Capture so canvas shortcuts don't step the editor slide underneath.
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [open, slideIds, onClose]);

  if (!open) return null;

  const activeSnap = snapshots.find((s) => s.id === activeId);
  const activeImage = activeSnap?.preview ?? activeSnap?.thumbnail ?? null;

  const goPrev = () => {
    setActiveId((id) => slideIds[Math.max(0, slideIds.indexOf(id) - 1)] ?? id);
  };

  const goNext = () => {
    setActiveId((id) => slideIds[Math.min(slideIds.length - 1, slideIds.indexOf(id) + 1)] ?? id);
  };

  const thumbW = 56;
  const thumbH = Math.round(thumbW / aspectRatio);

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-state="open"
      data-slot="preview-modal"
      className={cn(
        "fixed inset-0 z-50 flex animate-in fade-in-0 flex-col bg-background/95 backdrop-blur-md duration-200 select-none",
        className,
      )}
    >
      <div className="grid shrink-0 grid-cols-3 items-center px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:py-4">
        <div className="flex min-w-0 items-center gap-3">
          {stepLabel ? (
            <span className="truncate text-[13px] text-foreground">{stepLabel}</span>
          ) : null}
          {rendering && (
            <span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
              <Loader2 className="size-3 animate-spin" />
              <span className="hidden sm:inline">{t("preparing")}</span>
            </span>
          )}
        </div>
        <div className="flex items-center justify-self-center rounded-md bg-muted p-0.5 text-[13px]">
          <button
            type="button"
            onClick={() => setView("slides")}
            className={cn(
              "h-7 rounded-md px-2.5 transition-colors sm:px-3",
              view === "slides" ? "bg-background text-foreground" : "text-muted-foreground",
            )}
          >
            {t("slides")}
          </button>
          <button
            type="button"
            onClick={() => setView("phone")}
            className={cn(
              "h-7 rounded-md px-2.5 transition-colors sm:px-3",
              view === "phone" ? "bg-background text-foreground" : "text-muted-foreground",
            )}
          >
            {t("phone")}
          </button>
        </div>
        <div className="flex items-center justify-self-end gap-2 sm:gap-3">
          <span className="font-mono text-[12px] text-muted-foreground sm:text-[13px]">
            {activeIdx + 1} / {slides.length}
          </span>
          {confirm ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={confirm.confirming}
                onClick={onClose}
              >
                {confirm.cancelLabel}
              </Button>
              <Button
                type="button"
                disabled={confirm.disabled || confirm.confirming || slides.length === 0}
                onClick={confirm.onConfirm}
              >
                {confirm.confirming ? (
                  <Loader2 className="animate-spin" />
                ) : null}
                {confirm.confirmLabel}
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="size-9 rounded-md text-muted-foreground hover:text-foreground"
            >
              <X className="size-5" />
            </Button>
          )}
        </div>
      </div>

      {view === "phone" ? (
        <div className="flex shrink-0 justify-center px-4 pb-3">
          <div className="flex max-w-[min(100%,42rem)] gap-0.5 overflow-x-auto rounded-md bg-muted/50 p-1">
            {SOCIAL_PREVIEW_NETWORKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setNetwork(item.id)}
                className={cn(
                  "h-8 shrink-0 rounded-md px-3 text-[12px] font-medium tracking-tight transition-colors",
                  phoneNetwork === item.id
                    ? "bg-background text-foreground"
                    : "text-muted-foreground hover:bg-background/50 hover:text-foreground",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1 items-center justify-center gap-2 px-2 sm:gap-4 sm:px-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={goPrev}
          disabled={activeIdx === 0}
          className="hidden w-10 shrink-0 rounded-md disabled:opacity-20 sm:inline-flex"
        >
          <ChevronLeft className="size-5" />
        </Button>

        {view === "phone" ? (
          <div className="flex h-full min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
            <SocialPhonePreview
              network={phoneNetwork}
              image={activeImage}
              images={snapshots.map(
                (snap) => snap.preview ?? snap.thumbnail ?? null,
              )}
              loading={activeSnap?.loading}
              aspectRatio={aspectRatio}
              slideIndex={activeIdx}
              slideTotal={Math.max(slides.length, 1)}
              author={author}
              onPrev={goPrev}
              onNext={goNext}
              className="max-h-full max-w-[min(100%,18rem)] sm:max-w-[min(100%,22rem)]"
            />
          </div>
        ) : (
          <div
            className="relative overflow-hidden rounded-xl bg-muted/20 ring-1 ring-border/50 transition-all duration-200"
            style={{
              aspectRatio,
              height: aspectRatio < 1 ? "min(72vh, 680px)" : undefined,
              width: aspectRatio >= 1 ? "min(72vw, 860px)" : undefined,
              maxHeight: "72vh",
              maxWidth: "88vw",
            }}
          >
            {activeSnap?.loading && !activeImage ? (
              <div className="absolute inset-0 flex items-center justify-center bg-muted/40">
                <Loader2 className="size-8 animate-spin text-muted-foreground" />
              </div>
            ) : activeImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeImage}
                alt={t("slideAlt", { n: activeIdx + 1 })}
                className="h-full w-full object-contain"
                draggable={false}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center border border-dashed border-border/60 bg-background">
                <span className="text-[13px] text-muted-foreground">{t("emptySlide")}</span>
              </div>
            )}
          </div>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={goNext}
          disabled={activeIdx === slides.length - 1}
          className="hidden w-10 shrink-0 rounded-md disabled:opacity-20 sm:inline-flex"
        >
          <ChevronRight className="size-5" />
        </Button>
      </div>

      <div className="flex shrink-0 items-center justify-center gap-2 overflow-x-auto border-t border-border/40 px-6 py-4">
        {snapshots.map((snap, i) => {
          const isActive = snap.id === activeId;
          const stripSrc = snap.thumbnail ?? snap.preview;
          return (
            <button
              key={snap.id}
              type="button"
              onClick={() => setActiveId(snap.id)}
              className={cn(
                "relative shrink-0 overflow-hidden rounded-md ring-2 transition-all duration-150",
                isActive
                  ? "scale-105 ring-foreground"
                  : "ring-transparent opacity-50 hover:opacity-100 hover:ring-border",
              )}
              style={{ width: thumbW, height: thumbH }}
            >
              {snap.loading && !stripSrc ? (
                <div className="flex h-full w-full items-center justify-center bg-muted">
                  <Loader2 className="size-3 animate-spin text-muted-foreground" />
                </div>
              ) : stripSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={stripSrc}
                  alt={t("previewAlt", { n: i + 1 })}
                  className="h-full w-full object-cover"
                  draggable={false}
                />
              ) : (
                <div className="h-full w-full bg-muted" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
