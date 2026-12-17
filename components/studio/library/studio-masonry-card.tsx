"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Stable pseudo-random aspect so masonry reads as uneven tiles before/without preview. */
export function masonryAspectForId(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) | 0;
  const aspects = [
    "aspect-[3/4]",
    "aspect-[4/5]",
    "aspect-[1/1]",
    "aspect-[4/3]",
    "aspect-[3/5]",
    "aspect-[5/4]",
  ] as const;
  return aspects[Math.abs(hash) % aspects.length]!;
}

export const studioMasonryList =
  "columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4";

export const studioMasonryItem = "mb-4 break-inside-avoid";

export function studioCanvasThumbSrc(canvasId: string) {
  return `/api/studio/canvas/${encodeURIComponent(canvasId)}/thumb`;
}

export function StudioCanvasPreview({
  canvasId,
  className,
  aspectClassName,
}: {
  canvasId: string;
  className?: string;
  aspectClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-md bg-muted/50",
        aspectClassName ?? masonryAspectForId(canvasId),
        className,
      )}
    >
      {!failed ? (
        // Auth-gated thumb route (CDN redirect / data image / SVG fill).
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={studioCanvasThumbSrc(canvasId)}
          alt=""
          className={cn(
            "absolute inset-0 size-full object-cover transition-opacity",
            loaded ? "opacity-100" : "opacity-0",
          )}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
      {!loaded ? (
        <div
          className={cn(
            "absolute inset-0 bg-muted/60",
            !failed && "animate-pulse",
          )}
        />
      ) : null}
    </div>
  );
}

/** Reference card: media tile + title row with muted badge. */
export function StudioMasonryCard({
  href,
  title,
  badge,
  canvasId,
  menu,
}: {
  href?: string;
  title: string;
  badge?: string;
  canvasId: string;
  menu?: ReactNode;
}) {
  const media = (
    <div className="relative">
      <StudioCanvasPreview canvasId={canvasId} />
      {menu}
    </div>
  );

  return (
    <div className="group">
      {href ? (
        <Link
          href={href}
          className="block outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
        >
          {media}
        </Link>
      ) : (
        media
      )}
      <div className="mt-2 flex min-w-0 items-center gap-2 px-0.5">
        {href ? (
          <Link
            href={href}
            className="min-w-0 truncate text-[13px] font-normal text-foreground outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/20"
          >
            {title}
          </Link>
        ) : (
          <p className="min-w-0 truncate text-[13px] font-normal text-foreground">
            {title}
          </p>
        )}
        {badge ? (
          <span className="shrink-0 rounded-md bg-muted/50 px-2 py-0.5 text-[11px] font-normal text-muted-foreground">
            {badge}
          </span>
        ) : null}
      </div>
    </div>
  );
}
