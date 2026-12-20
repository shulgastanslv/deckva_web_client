"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { PublicFeedItem, PublicFeedKind } from "@/actions/public-feed";
import { PublicWorkMedia } from "@/components/studio/public-work-media";

const CAPTION_H = 72;
const GAP = 8;

export function columnCountForWidth(width: number) {
  if (width < 440) return 2;
  if (width < 620) return 3;
  if (width < 780) return 4;
  if (width < 880) return 5;
  return 6;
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
  if (item.kind === "video") return 9 / 16;
  return 4 / 5;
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
  const [columns, setColumns] = useState(6);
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
    <div ref={hostRef} className="flex w-full items-start gap-2">
      {packed.map((column, columnIndex) => (
        <div
          key={`col-${columnIndex}`}
          className="flex min-w-0 flex-1 flex-col gap-2"
        >
          {column.map((item) => {
            const key = publicWorkKey(item);
            const ratio = ratioOf(item, ratios[key]);
            return (
              <button
                key={key}
                type="button"
                onClick={() => onOpen(item)}
                aria-label={`${item.title} · ${kindLabel(item.kind)}`}
                className="block w-full rounded-3xl hover:opacity-90"
              >
                <div className="w-full" style={{ aspectRatio: String(ratio) }}>
                  <PublicWorkMedia
                    src={
                      item.layout === "carousel" && item.itemPreviewSrcs[0]
                        ? item.itemPreviewSrcs[0]
                        : item.previewSrc
                    }
                    mediaSrc={item.mediaSrc ?? item.itemMediaSrcs?.[0]}
                    playback={item.kind === "video" ? "tile" : "still"}
                    className="size-full rounded-3xl ring-0 border-none shadow-none"
                    imgClassName="absolute inset-0"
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
                </div>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
