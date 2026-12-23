"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { cn } from "@/lib/utils";

export function ChatSlideCarousel({
  urls,
  slideCount,
  generating = false,
  generatingLabel,
  aspectClass = "aspect-[4/5]",
  onOpen,
}: {
  urls: string[];
  slideCount?: number;
  generating?: boolean;
  generatingLabel?: string;
  aspectClass?: string;
  onOpen?: (index: number) => void;
}) {
  const t = useTranslations("infinity.phonePreview");
  const count = generating
    ? Math.max(1, slideCount ?? (urls.length || 4))
    : urls.length;
  const [index, setIndex] = useState(0);
  const safeIndex = Math.min(index, Math.max(count - 1, 0));
  const url = urls[safeIndex];

  if (count <= 0) return null;

  const go = (delta: number) => {
    if (count < 2) return;
    setIndex((prev) => (prev + delta + count) % count);
  };

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-[1.35rem] bg-muted/40">
        <button
          type="button"
          disabled={generating || !url}
          className={cn(
            "relative block w-full outline-none",
            "focus-visible:ring-2 focus-visible:ring-ring/20",
            generating && "animate-pulse",
          )}
          onClick={() => {
            if (!generating && url) onOpen?.(safeIndex);
          }}
        >
          {url && !generating ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt=""
              className={cn(aspectClass, "w-full object-cover")}
            />
          ) : (
            <span
              className={cn(
                "flex w-full items-end justify-center bg-muted/50 pb-5",
                aspectClass,
              )}
            >
              <span className="rounded-md bg-background/80 px-2.5 py-1 text-[12px] font-normal text-muted-foreground">
                {generatingLabel}
              </span>
            </span>
          )}
        </button>
        {count > 1 && !generating ? (
          <>
            <button
              type="button"
              aria-label={t("previousSlide")}
              onClick={() => go(-1)}
              className="absolute top-1/2 left-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-background/80 text-foreground"
            >
              <ChevronLeft className="size-4 stroke-[1.5]" />
            </button>
            <button
              type="button"
              aria-label={t("nextSlide")}
              onClick={() => go(1)}
              className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-background/80 text-foreground"
            >
              <ChevronRight className="size-4 stroke-[1.5]" />
            </button>
          </>
        ) : null}
      </div>
      {count > 1 ? (
        <div className="flex items-center justify-center gap-1.5">
          {Array.from({ length: count }, (_, slideIndex) => (
            <button
              key={slideIndex}
              type="button"
              aria-label={`${slideIndex + 1} / ${count}`}
              onClick={() => setIndex(slideIndex)}
              className={cn(
                "h-1.5 rounded-full transition-all",
                slideIndex === safeIndex
                  ? "w-4 bg-foreground"
                  : "w-1.5 bg-muted-foreground/40",
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
