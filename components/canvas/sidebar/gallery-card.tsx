"use client";

import type { DragEvent, ReactNode } from "react";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";

import { beginImageDrag, endImageDrag } from "@/lib/canvas/image-drag";
import { cn } from "@/lib/utils";

const RECENT_COUNT = 6;

export function carouselMeta(slideCount: number, aspectRatio: string) {
  const count = Math.max(1, slideCount || 1);
  return `${count} ${count === 1 ? "slide" : "slides"} · ${aspectRatio}`;
}

export function splitGallery<T>(items: T[], expanded: boolean) {
  if (expanded || items.length <= RECENT_COUNT) {
    return { recent: items, more: [] as T[] };
  }
  return {
    recent: items.slice(0, RECENT_COUNT),
    more: items.slice(RECENT_COUNT),
  };
}

export function GallerySection({
  title,
  action,
  onAction,
  children,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <h3 className="text-[13px] font-medium text-foreground">{title}</h3>
        {action ? (
          <button
            type="button"
            onClick={onAction}
            className="shrink-0 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
          >
            {action}
          </button>
        ) : null}
      </div>
      <div className="grid grid-cols-3 gap-2">{children}</div>
    </section>
  );
}

export function GalleryCard({
  title,
  previewUrl,
  meta,
  busy,
  active,
  onClick,
  badge,
  menu,
  dragSrc,
  showTitle = true,
  dense = false,
}: {
  title: string;
  previewUrl?: string | null;
  meta?: string;
  busy?: boolean;
  active?: boolean;
  onClick: () => void;
  badge?: ReactNode;
  menu?: ReactNode;
  /** When set, the card can be dragged onto the canvas. */
  dragSrc?: string | null;
  /** Caption under the thumb. Off for dense palettes. */
  showTitle?: boolean;
  /** Square thumb, no tilt — for sidebar palettes. */
  dense?: boolean;
}) {
  const onDragStart = (event: DragEvent<HTMLButtonElement>) => {
    if (!dragSrc) return;
    beginImageDrag(dragSrc);
    event.dataTransfer.effectAllowed = "copy";
    event.dataTransfer.setData("text/plain", "deckva-image");
  };
  return (
    <div className="group flex flex-col gap-1.5">
      <div className="relative">
        <button
          type="button"
          aria-label={title}
          disabled={busy}
          draggable={Boolean(dragSrc) && !busy}
          onDragStart={onDragStart}
          onDragEnd={() => endImageDrag()}
          onClick={onClick}
          className={cn(
            "relative block w-full cursor-pointer overflow-hidden rounded-md bg-muted/40 duration-300 disabled:opacity-60",
            dense
              ? "aspect-square hover:opacity-90"
              : "aspect-4/5 border border-border/50 hover:rotate-2 hover:opacity-80",
            active && "ring-foreground",
          )}
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="" className="h-full w-full object-cover" draggable={false} />
          ) : (
            <span className="flex h-full items-center justify-center px-2 text-center text-[10px] font-medium leading-tight text-muted-foreground">
              {title}
            </span>
          )}
          {busy ? (
            <span className="absolute inset-0 flex items-center justify-center bg-background/50">
              <Loader2 className="size-3.5 animate-spin" />
            </span>
          ) : null}
        </button>
        {menu ? <div className="absolute top-1 right-1 z-10">{menu}</div> : null}
        {badge ? <div className="absolute right-1 bottom-1 z-10">{badge}</div> : null}
      </div>
      {showTitle ? (
        <button
          type="button"
          disabled={busy}
          onClick={onClick}
          className="flex min-w-0 flex-col px-0.5 text-left disabled:opacity-60"
        >
          <span className="truncate text-[13px] font-medium text-foreground">{title}</span>
          {meta ? <span className="truncate text-[10px] text-muted-foreground">{meta}</span> : null}
        </button>
      ) : null}
    </div>
  );
}