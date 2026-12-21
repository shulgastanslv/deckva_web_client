"use client";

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
  const count = generating
    ? Math.max(1, slideCount ?? (urls.length || 4))
    : urls.length;

  if (count <= 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: count }, (_, slideIndex) => {
        const url = urls[slideIndex];
        return (
          <button
            key={url ? `${url.slice(0, 48)}-${slideIndex}` : `pending-${slideIndex}`}
            type="button"
            disabled={generating || !url}
            className={cn(
              "relative w-full overflow-hidden rounded-[1.35rem] bg-muted/40 outline-none",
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
  );
}
