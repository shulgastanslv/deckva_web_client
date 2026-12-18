"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { PublicFeedItem, PublicFeedKind } from "@/actions/public-feed";
import { StudioAvatar } from "@/components/studio/ui/studio-avatar";

const CAPTION_H = 72;
const GAP = 12;

function columnCountForWidth(width: number) {
  if (width < 560) return 2;
  if (width < 840) return 3;
  if (width < 1120) return 4;
  return 5;
}

export function publicWorkKey(item: Pick<PublicFeedItem, "kind" | "id">) {
  return `${item.kind}-${item.id}`;
}

function ratioOf(item: PublicFeedItem, measured?: { w: number; h: number }) {
  if (measured && measured.w > 0 && measured.h > 0) {
    return measured.w / measured.h;
  }
  if (item.width && item.height && item.width > 2 && item.height > 2) {
    return item.width / item.height;
  }
  if (item.kind === "canvas" || item.kind === "frame") return 3 / 4;
  if (item.kind === "asset") return 1;
  return 4 / 5;
}

function FeedPreview({
  src,
  ratio,
  onRatio,
}: {
  src: string;
  ratio: number;
  onRatio: (width: number, height: number) => void;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className="overflow-hidden rounded-xl bg-muted/40"
      style={{ aspectRatio: String(ratio) }}
    >
      {failed ? null : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="size-full object-cover"
          onLoad={(event) => {
            const img = event.currentTarget;
            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
              onRatio(img.naturalWidth, img.naturalHeight);
            }
          }}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export function PublicWorksMasonry({
  items,
  kindLabel,
  onOpen,
}: {
  items: PublicFeedItem[];
  kindLabel: (kind: PublicFeedKind) => string;
  onOpen: (item: PublicFeedItem) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(5);
  const [ratios, setRatios] = useState<Record<string, { w: number; h: number }>>(
    {},
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const sync = () => setColumns(columnCountForWidth(host.clientWidth));
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  const packed = useMemo(() => {
    const cols: PublicFeedItem[][] = Array.from({ length: columns }, () => []);
    const heights = Array.from({ length: columns }, () => 0);
    for (const item of items) {
      const key = publicWorkKey(item);
      const ratio = ratioOf(item, ratios[key]);
      let target = 0;
      for (let i = 1; i < columns; i += 1) {
        if (heights[i]! < heights[target]!) target = i;
      }
      cols[target]!.push(item);
      heights[target]! += 1 / Math.max(ratio, 0.35) + CAPTION_H / 240 + GAP / 240;
    }
    return cols;
  }, [columns, items, ratios]);

  return (
    <div ref={hostRef} className="flex w-full items-start gap-3">
      {packed.map((column, columnIndex) => (
        <div
          key={`col-${columnIndex}`}
          className="flex min-w-0 flex-1 flex-col gap-4"
        >
          {column.map((item) => {
            const key = publicWorkKey(item);
            const ratio = ratioOf(item, ratios[key]);
            const author = item.authorName?.trim() || null;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onOpen(item)}
                className="block w-full rounded-xl text-left outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/20"
              >
                <FeedPreview
                  src={item.previewSrc}
                  ratio={ratio}
                  onRatio={(width, height) => {
                    setRatios((prev) => {
                      const current = prev[key];
                      if (
                        current &&
                        current.w === width &&
                        current.h === height
                      ) {
                        return prev;
                      }
                      return { ...prev, [key]: { w: width, h: height } };
                    });
                  }}
                />
                <div className="mt-2.5 min-w-0 px-0.5">
                  <p className="truncate text-[14px] font-normal text-foreground">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] font-normal text-muted-foreground">
                    {kindLabel(item.kind)}
                  </p>
                  <div className="mt-2 flex min-w-0 items-center gap-1.5">
                    <StudioAvatar
                      src={item.authorImage}
                      name={author}
                      className="size-5 text-[10px] font-normal"
                    />
                    <span className="truncate text-[12px] font-normal text-muted-foreground">
                      {author ?? kindLabel(item.kind)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
