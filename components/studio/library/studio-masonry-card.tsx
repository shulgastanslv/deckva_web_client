"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";

import { LockIcon as Lock } from "@/components/icons/lock";
import { LockKeyholeOpenIcon as LockOpen } from "@/components/icons/lock-keyhole-open";
import { StarIcon as Star } from "@/components/icons/star";
import { cn } from "@/lib/utils";

export function studioCanvasThumbSrc(canvasId: string) {
  return `/api/studio/canvas/${encodeURIComponent(canvasId)}/thumb`;
}

/** Dense project grid — more canvases per row. */
export const studioProjectGrid =
  "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7";

/** @deprecated use studioProjectGrid */
export const studioMasonryList = studioProjectGrid;
/** @deprecated grid items need no break-inside class */
export const studioMasonryItem = "min-w-0";

export function StudioCanvasPreview({
  canvasId,
  className,
  aspectClassName = "aspect-[3/4]",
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
        "relative w-full overflow-hidden rounded-md bg-muted/40",
        aspectClassName,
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
            "absolute inset-0 bg-muted/50",
            !failed && "animate-pulse",
          )}
        />
      ) : null}
    </div>
  );
}

type StudioProjectCardProps = {
  href?: string;
  canvasId: string;
  title: string;
  meta: string;
  isPublic?: boolean;
  starred?: boolean;
  starLabel?: string;
  privateLabel?: string;
  publicLabel?: string;
  onToggleStar?: () => void;
  starDisabled?: boolean;
  menu?: ReactNode;
};

/** Studio project tile: muted preview, no border chrome, compact meta. */
export function StudioProjectCard({
  href,
  canvasId,
  title,
  meta,
  isPublic = false,
  starred = false,
  starLabel,
  privateLabel,
  publicLabel,
  onToggleStar,
  starDisabled,
  menu,
}: StudioProjectCardProps) {
  const preview = (
    <div className="relative">
      <StudioCanvasPreview canvasId={canvasId} />
      {onToggleStar ? (
        <button
          type="button"
          disabled={starDisabled}
          aria-label={starLabel}
          aria-pressed={starred}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleStar();
          }}
          className={cn(
            "absolute right-1 top-1 z-10 inline-flex size-7 items-center justify-center rounded-full bg-background/85 text-muted-foreground transition-colors hover:bg-background hover:text-foreground",
            starred && "text-foreground",
          )}
        >
          <Star className="size-3.5 stroke-[1.5]" active={starred} />
        </button>
      ) : null}
    </div>
  );

  const titleRow = (
    <div className="flex min-w-0 items-center gap-1">
      <span className="min-w-0 flex-1 truncate text-[12px] font-normal text-foreground">
        {title}
      </span>
      <span
        className="inline-flex shrink-0 text-muted-foreground"
        title={isPublic ? publicLabel : privateLabel}
        aria-label={isPublic ? publicLabel : privateLabel}
      >
        {isPublic ? (
          <LockOpen className="size-3 stroke-[1.5]" />
        ) : (
          <Lock className="size-3 stroke-[1.5]" />
        )}
      </span>
    </div>
  );

  return (
    <div className="group flex min-w-0 flex-col gap-1">
      {href ? (
        <Link
          href={href}
          className="block outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/20"
        >
          {preview}
        </Link>
      ) : (
        preview
      )}

      <div className="flex min-w-0 flex-col gap-0 px-0.5">
        {href ? (
          <Link
            href={href}
            className="min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
          >
            {titleRow}
          </Link>
        ) : (
          titleRow
        )}

        <div className="flex min-w-0 items-center gap-1">
          <p className="min-w-0 flex-1 truncate text-[10px] font-normal text-muted-foreground">
            {meta}
          </p>
          {menu ? (
            <div className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 has-[[data-state=open]]:opacity-100">
              {menu}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** @deprecated use StudioProjectCard */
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
  return (
    <StudioProjectCard
      href={href}
      canvasId={canvasId}
      title={title}
      meta={badge ?? ""}
      menu={menu}
    />
  );
}
