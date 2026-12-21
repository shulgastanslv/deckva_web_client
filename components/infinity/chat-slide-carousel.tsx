"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export function ChatSlideCarousel({
  urls,
  slideCount,
  generating = false,
  generatingLabel,
  onOpen,
}: {
  urls: string[];
  slideCount?: number;
  generating?: boolean;
  generatingLabel?: string;
  onOpen?: (index: number) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = generating
    ? Math.max(1, slideCount ?? (urls.length || 4))
    : urls.length;

  useEffect(() => {
    const host = scrollerRef.current;
    if (!host) return;
    const onScroll = () => {
      const card = host.querySelector<HTMLElement>("[data-slide]");
      if (!card) return;
      const width = card.offsetWidth + 12;
      if (width <= 0) return;
      setIndex(Math.round(host.scrollLeft / width));
    };
    host.addEventListener("scroll", onScroll, { passive: true });
    return () => host.removeEventListener("scroll", onScroll);
  }, [count]);

  if (count <= 0) return null;

  return (
    <div className="space-y-2.5">
      <div
        ref={scrollerRef}
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {Array.from({ length: count }, (_, slideIndex) => {
          const url = urls[slideIndex];
          return (
            <button
              key={url ? `${url.slice(0, 48)}-${slideIndex}` : `pending-${slideIndex}`}
              type="button"
              data-slide=""
              disabled={generating || !url}
              className={cn(
                "relative w-[min(78%,17.5rem)] shrink-0 snap-center overflow-hidden rounded-[1.35rem] bg-muted/40 outline-none",
                "focus-visible:ring-2 focus-visible:ring-ring/20",
                generating && "animate-pulse",
              )}
              onClick={() => {
                if (!generating && url) onOpen?.(slideIndex);
              }}
            >
              {url && !generating ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={url}
                  alt=""
                  className="aspect-[4/5] w-full object-cover"
                />
              ) : (
                <span className="flex aspect-[4/5] w-full items-end justify-center bg-muted/50 pb-5">
                  <span className="rounded-md bg-background/80 px-2.5 py-1 text-[12px] font-normal text-muted-foreground">
                    {generatingLabel}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-1.5">
        {Array.from({ length: count }, (_, dot) => (
          <span
            key={dot}
            className={cn(
              "h-1.5 rounded-full transition-[width,background-color]",
              dot === index
                ? "w-3.5 bg-foreground"
                : "w-1.5 bg-foreground/20",
            )}
          />
        ))}
      </div>
    </div>
  );
}
