import type { ReactNode } from "react";

import { STUDIO_BOARD } from "@/components/studio/browse/studio-board-layout";
import { cn } from "@/lib/utils";
import { toAspectRatio } from "@/lib/ratio";

/** How far the back slides stick out. The front face stays the real ratio. */
const PEEK = [
  { x: 0, y: 0 },
  { x: 6, y: 5 },
  { x: 12, y: 10 },
] as const;

/**
 * Front slide keeps the project aspect ratio so object-cover does not
 * crop a 4:5 frame into a shifted picture. Back slides sit behind it.
 */
export function SlideStackPreview({
  urls,
  slideCount,
  aspectRatio,
  empty,
}: {
  urls: string[];
  slideCount: number;
  aspectRatio: unknown;
  empty?: ReactNode;
}) {
  const ratio = toAspectRatio(aspectRatio);
  const peekCount = Math.min(
    3,
    Math.max(urls.length > 0 ? urls.length : 0, Math.min(slideCount, 3)),
  );
  const layers = Math.max(1, peekCount);
  const stacked = layers > 1;

  return (
    <span
      className="relative block w-full"
      style={stacked ? { paddingRight: 12, paddingBottom: 10 } : undefined}
    >
    <span className="relative block w-full" style={{ aspectRatio: ratio }}>
      {stacked
        ? Array.from({ length: layers - 1 }, (_, i) => {
            const depth = layers - 1 - i;
            const url = urls[depth] ?? urls[0] ?? null;
            const peek = PEEK[depth] ?? PEEK[1];
            return (
              <span
                key={`peek-${depth}`}
                aria-hidden
                className="absolute inset-0 overflow-hidden rounded-2xl bg-muted/50"
                style={{
                  zIndex: depth,
                  transform: `translate(${peek.x}px, ${peek.y}px)`,
                }}
              >
                {url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={url}
                    alt=""
                    className="absolute inset-0 h-full w-full max-w-none object-cover object-center opacity-55"
                    draggable={false}
                  />
                ) : (
                  <span className="block size-full bg-muted/70" />
                )}
              </span>
            );
          })
        : null}

      <span className="absolute inset-0 z-[3] overflow-hidden rounded-2xl bg-muted/40 transition-colors group-hover:bg-muted/60">
        {urls[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={urls[0]}
            alt=""
            className="absolute inset-0 h-full w-full max-w-none object-cover object-center"
            draggable={false}
          />
        ) : (
          <span className="flex h-full items-center justify-center px-4 text-center">
            {empty}
          </span>
        )}
      </span>
    </span>
    </span>
  );
}

/** Landscape (~16:9) or tall story (~9:16) — span 2 cols in the board grid. */
export function cardSpansWide(aspectRatio: unknown) {
  const ratio = toAspectRatio(aspectRatio);
  return ratio >= 1.6 || ratio <= 0.6;
}

export function wideCardClass(aspectRatio: unknown) {
  return cn(cardSpansWide(aspectRatio) && STUDIO_BOARD.wideSpanClass);
}
