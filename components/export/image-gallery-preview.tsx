"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";

import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { DownloadIcon as Download } from "@/components/icons/download";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ImageGalleryPreview({
  open,
  onOpenChange,
  urls,
  initialIndex = 0,
  title,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  urls: string[];
  initialIndex?: number;
  title?: string;
}) {
  const t = useTranslations("dialogs.export");
  const tc = useTranslations("common");
  const [index, setIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const max = Math.max(0, urls.length - 1);
    setIndex(Math.min(Math.max(0, initialIndex), max));
  }, [open, initialIndex, urls.length]);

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

  const raw = urls[index] ?? null;
  const current =
    raw &&
    (/^https?:\/\//i.test(raw) || raw.startsWith("/media/")) &&
    (/\.(mp4|webm|mov)(\?|$)/i.test(raw) || raw.includes("/media/file/"))
      ? `/api/studio/media/video?src=${encodeURIComponent(raw)}`
      : raw;
  const count = urls.length;
  const heading = title?.trim() || t("preview");

  const downloadCurrent = async () => {
    if (!current) return;
    try {
      const res = await fetch(current);
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = `${heading.replace(/[^\w\-]+/g, "-").slice(0, 40) || "slide"}-${index + 1}.png`;
      a.click();
      URL.revokeObjectURL(href);
    } catch {
      window.open(current, "_blank", "noopener,noreferrer");
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-black text-white"
      role="dialog"
      aria-modal="true"
      aria-label={heading}
    >
      <header className="flex shrink-0 items-center gap-3 px-4 py-3 sm:px-5">
        <h2 className="min-w-0 flex-1 truncate text-[14px] font-normal tracking-tight text-white/90">
          {heading}
        </h2>
        {count > 0 ? (
          <span className="shrink-0 text-[12px] tabular-nums text-white/50">
            {index + 1}/{count}
          </span>
        ) : null}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="shrink-0 gap-1.5 bg-white/10 text-white hover:bg-white/15 hover:text-white"
          disabled={!current}
          onClick={() => void downloadCurrent()}
        >
          <Download className="size-5 stroke-[1.5]" />
          {t("download")}
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="shrink-0 text-white/80 hover:bg-white/10 hover:text-white"
          aria-label={tc("close")}
          onClick={() => onOpenChange(false)}
        >
          <X className="size-5 stroke-[1.5]" />
        </Button>
      </header>

      <div className="relative min-h-0 flex-1">
        {current ? (
          /^(data:video\/|blob:)/i.test(current) ||
          /\.(mp4|webm|mov)(\?|$)/i.test(current) ||
          current.includes("/media/file/") ||
          current.includes("/api/studio/media/video") ? (
            <video
              src={current}
              controls
              playsInline
              className="absolute inset-0 m-auto max-h-full max-w-full object-contain px-12 py-2 sm:px-16"
            />
          ) : (
          // eslint-disable-next-line @next/next/no-img-element -- preview urls / data URLs
          <img
            src={current}
            alt=""
            className="absolute inset-0 m-auto max-h-full max-w-full object-contain px-12 py-2 sm:px-16"
            draggable={false}
          />
          )
        ) : (
          <div className="flex h-full items-center justify-center text-[13px] text-white/50">
            {t("previewEmpty")}
          </div>
        )}

        {count > 1 ? (
          <>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="absolute top-1/2 left-3 z-10 -translate-y-1/2 bg-white/10 text-white hover:bg-white/15 hover:text-white"
              aria-label={tc("previous")}
              onClick={() => setIndex((prev) => (prev - 1 + count) % count)}
            >
              <ChevronLeft className="size-5 stroke-[1.5]" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="absolute top-1/2 right-3 z-10 -translate-y-1/2 bg-white/10 text-white hover:bg-white/15 hover:text-white"
              aria-label={tc("next")}
              onClick={() => setIndex((prev) => (prev + 1) % count)}
            >
              <ChevronRight className="size-5 stroke-[1.5]" />
            </Button>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="flex shrink-0 gap-2 overflow-x-auto px-4 py-3 sm:px-5">
          {urls.map((url, i) => (
            <button
              key={`${url}-${i}`}
              type="button"
              className={cn(
                "relative size-14 shrink-0 overflow-hidden rounded-md bg-white/10 transition-colors",
                i === index
                  ? "ring-2 ring-[#0D99FF] ring-offset-2 ring-offset-black"
                  : "hover:bg-white/15",
              )}
              onClick={() => setIndex(i)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>,
    document.body,
  );
}
