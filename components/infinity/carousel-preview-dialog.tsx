"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";

import { PhoneFrame } from "@/components/studio/ui/phone-frame";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import { useInfinityManager } from "@/context/infinity-canvas";
import { cn } from "@/lib/utils";

type PreviewMode = "phone" | "slides";

/** Full-viewport carousel preview (not a small dialog). */
export function CarouselPreviewDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const manager = useInfinityManager();
  const t = useTranslations("infinity.preview");
  const th = useTranslations("infinity.header");
  const tc = useTranslations("common");
  const [mode, setMode] = useState<PreviewMode>("phone");
  const [urls, setUrls] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [preparing, setPreparing] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || !manager) return;
    let cancelled = false;
    setPreparing(true);
    setIndex(0);
    setMode("phone");
    const id = window.setTimeout(() => {
      try {
        const frames = manager.listFrameRects();
        const next = frames.map((frame) =>
          manager.captureFrameDataUrl(frame, "png"),
        );
        if (!cancelled) setUrls(next.filter(Boolean));
      } finally {
        if (!cancelled) setPreparing(false);
      }
    }, 40);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [open, manager]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onOpenChange(false);
        return;
      }
      if (urls.length < 2) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((prev) => (prev - 1 + urls.length) % urls.length);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((prev) => (prev + 1) % urls.length);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onOpenChange, urls.length]);

  if (!mounted || !open) return null;

  const current = urls[index] ?? null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-background"
      role="dialog"
      aria-modal="true"
      aria-label={
        th.has("previewCarousel") ? th("previewCarousel") : "Preview"
      }
    >
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/40 px-3.5 md:px-6">
        <h1 className="min-w-0 flex-1 truncate text-[16px] font-semibold tracking-tight text-foreground">
          {th.has("previewCarousel") ? th("previewCarousel") : "Preview"}
        </h1>

        <Tabs
          value={mode}
          onValueChange={(value) => setMode(value as PreviewMode)}
        >
          <TabsList>
            <TabsTrigger value="phone">{t("phone")}</TabsTrigger>
            <TabsTrigger value="slides">{t("slides")}</TabsTrigger>
          </TabsList>
        </Tabs>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="rounded-md"
          aria-label={tc("close")}
          onClick={() => onOpenChange(false)}
        >
          <X className="size-5 stroke-[1.5]" />
        </Button>
      </header>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        {preparing ? (
          <p className="flex h-full items-center justify-center text-[14px] text-muted-foreground">
            {t("preparing")}
          </p>
        ) : urls.length === 0 ? (
          <p className="flex h-full items-center justify-center text-[14px] text-muted-foreground">
            {t("emptySlide")}
          </p>
        ) : mode === "phone" ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-4 py-6">
            <PhoneFrame
              size="auto"
              className="h-[min(72dvh,40rem)] w-auto max-w-[min(100%,22rem)] shrink-0"
            >
              {current ? (
                // Captured slide PNG from the live canvas.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={current}
                  alt={t("slideAlt", { n: index + 1 })}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-neutral-900 text-[12px] text-neutral-400">
                  {t("emptySlide")}
                </div>
              )}
            </PhoneFrame>

            {urls.length > 1 ? (
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="rounded-md"
                  aria-label={t("slideAlt", { n: Math.max(1, index) })}
                  onClick={() =>
                    setIndex((prev) => (prev - 1 + urls.length) % urls.length)
                  }
                >
                  <ChevronLeft className="size-5 stroke-[1.5]" />
                </Button>
                <span className="min-w-14 text-center text-[14px] text-muted-foreground">
                  {index + 1} / {urls.length}
                </span>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="rounded-md"
                  aria-label={t("slideAlt", { n: index + 2 })}
                  onClick={() =>
                    setIndex((prev) => (prev + 1) % urls.length)
                  }
                >
                  <ChevronRight className="size-5 stroke-[1.5]" />
                </Button>
              </div>
            ) : null}

            <div className="flex max-w-full gap-2 overflow-x-auto px-1 pb-1">
              {urls.map((url, i) => (
                <button
                  key={`film-${i}`}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={cn(
                    "h-16 w-12 shrink-0 overflow-hidden rounded-md bg-muted/40 outline-none transition-colors",
                    "hover:bg-muted/55 focus-visible:ring-2 focus-visible:ring-ring/20",
                    i === index && "ring-2 ring-ring/35",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={t("previewAlt", { n: i + 1 })}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-full overflow-y-auto overscroll-contain px-4 py-6 md:px-8">
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {urls.map((url, i) => (
                <button
                  key={`preview-${i}`}
                  type="button"
                  onClick={() => {
                    setIndex(i);
                    setMode("phone");
                  }}
                  className={cn(
                    "overflow-hidden rounded-md bg-muted/40 outline-none transition-colors",
                    "hover:bg-muted/55 focus-visible:ring-2 focus-visible:ring-ring/20",
                    i === index && "ring-2 ring-ring/30",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={t("previewAlt", { n: i + 1 })}
                    className="aspect-[4/5] w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
