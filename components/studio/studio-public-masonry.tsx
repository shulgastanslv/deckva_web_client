"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  listPublicFeed,
  type PublicFeedItem,
  type PublicFeedKind,
} from "@/actions/public-feed";
import { PUBLIC_FEED_EVENT } from "@/hooks/use-selected-object";
import { cn } from "@/lib/utils";

const FILTERS: Array<"all" | PublicFeedKind> = [
  "all",
  "canvas",
  "frame",
  "element",
  "asset",
];

const CAPTION_H = 44;
const GAP = 12;

function columnCountForWidth(width: number) {
  if (width < 560) return 2;
  if (width < 840) return 3;
  if (width < 1120) return 4;
  return 5;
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

function MasonryGrid({
  items,
  ratios,
  onRatio,
  kindLabel,
}: {
  items: PublicFeedItem[];
  ratios: Record<string, { w: number; h: number }>;
  onRatio: (key: string, width: number, height: number) => void;
  kindLabel: (kind: PublicFeedKind) => string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(5);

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
      const key = `${item.kind}-${item.id}`;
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
          className="flex min-w-0 flex-1 flex-col gap-3"
        >
          {column.map((item) => {
            const key = `${item.kind}-${item.id}`;
            const ratio = ratioOf(item, ratios[key]);
            const card = (
              <>
                <FeedPreview
                  src={item.previewSrc}
                  ratio={ratio}
                  onRatio={(width, height) => onRatio(key, width, height)}
                />
                <div className="mt-2 min-w-0 px-0.5">
                  <p className="truncate text-[13px] font-normal text-foreground">
                    {item.title}
                  </p>
                  <p className="truncate text-[12px] font-normal text-muted-foreground">
                    {item.authorName
                      ? `${item.authorName} · ${kindLabel(item.kind)}`
                      : kindLabel(item.kind)}
                  </p>
                </div>
              </>
            );

            return item.kind === "canvas" ? (
              <Link
                key={key}
                href={`/studio/editor?canvas=${encodeURIComponent(item.id)}`}
                className="block outline-none transition-opacity hover:opacity-90"
              >
                {card}
              </Link>
            ) : (
              <div key={key}>{card}</div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function StudioPublicMasonry() {
  const t = useTranslations("studio.home");
  const [items, setItems] = useState<PublicFeedItem[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [ratios, setRatios] = useState<Record<string, { w: number; h: number }>>(
    {},
  );

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      void listPublicFeed({ take: 60 }).then((result) => {
        if (cancelled || result.success === false) return;
        setItems(result.items);
      });
    };
    load();
    window.addEventListener(PUBLIC_FEED_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(PUBLIC_FEED_EVENT, load);
    };
  }, []);

  const visible = useMemo(
    () =>
      filter === "all" ? items : items.filter((item) => item.kind === filter),
    [filter, items],
  );

  return (
    <section className="mt-10 w-full max-w-[88rem] sm:mt-12">
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {FILTERS.map((id) => {
          const selected = filter === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              onClick={() => setFilter(id)}
              className={cn(
                "rounded-md px-3 py-1.5 text-[13px] font-normal transition-colors",
                selected
                  ? "bg-muted/70 text-foreground"
                  : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
              )}
            >
              {t(`feedFilter.${id}`)}
            </button>
          );
        })}
      </div>

      <h3 className="mb-3 text-[15px] font-normal text-foreground">
        {t("publicFeed")}
      </h3>

      {visible.length === 0 ? (
        <p className="py-10 text-[13px] font-normal text-muted-foreground">
          {t("publicFeedEmpty")}
        </p>
      ) : (
        <MasonryGrid
          items={visible}
          ratios={ratios}
          onRatio={(key, width, height) => {
            setRatios((prev) => {
              const current = prev[key];
              if (current && current.w === width && current.h === height) {
                return prev;
              }
              return { ...prev, [key]: { w: width, h: height } };
            });
          }}
          kindLabel={(kind) => t(`feedKind.${kind}`)}
        />
      )}
    </section>
  );
}
