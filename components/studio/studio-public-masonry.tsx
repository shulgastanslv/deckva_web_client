"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import {
  type PublicFeedItem,
  type PublicFeedKind,
} from "@/actions/public-feed";
import { PublicWorkViewer } from "@/components/studio/public-work-viewer";
import { PublicWorksMasonry } from "@/components/studio/public-works-masonry";
import { StudioHomeMasonrySkeleton } from "@/components/studio/studio-home-skeleton";
import { usePublicFeedInfiniteQuery } from "@/lib/studio/query-hooks";
import { cn } from "@/lib/utils";

const FILTERS: Array<"all" | PublicFeedKind> = [
  "all",
  "canvas",
  "frame",
  "element",
  "asset",
];

const HOME_FEED_PAGE = 24;

export function StudioPublicMasonry({
  scrollRoot,
}: {
  scrollRoot?: HTMLDivElement | null;
}) {
  const t = useTranslations("studio.home");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [active, setActive] = useState<PublicFeedItem | null>(null);
  const kind = filter === "all" ? undefined : filter;
  const feedQuery = usePublicFeedInfiniteQuery(HOME_FEED_PAGE, true, kind);
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = feedQuery;
  const items = useMemo(
    () => feedQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [feedQuery.data],
  );
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { root: scrollRoot ?? null, rootMargin: "240px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    items.length,
    scrollRoot,
  ]);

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

      {feedQuery.isPending ? (
        <StudioHomeMasonrySkeleton />
      ) : items.length === 0 ? (
        <p className="py-10 text-[13px] font-normal text-muted-foreground">
          {t("publicFeedEmpty")}
        </p>
      ) : (
        <PublicWorksMasonry
          items={items}
          kindLabel={(kindLabel) => t(`feedKind.${kindLabel}`)}
          onOpen={setActive}
        />
      )}

      {feedQuery.isFetchingNextPage ? (
        <div className="mt-4">
          <StudioHomeMasonrySkeleton />
        </div>
      ) : null}

      <div ref={sentinelRef} className="h-8 w-full" aria-hidden />
      {feedQuery.isFetchingNextPage ? (
        <p className="sr-only">{t("loadingMore")}</p>
      ) : null}

      <PublicWorkViewer
        item={active}
        items={items}
        open={Boolean(active)}
        onOpenChange={(open) => {
          if (!open) setActive(null);
        }}
        onSelect={setActive}
      />
    </section>
  );
}
