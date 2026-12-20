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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePublicFeedInfiniteQuery } from "@/lib/studio/query-hooks";

const FILTERS: Array<"all" | PublicFeedKind> = [
  "all",
  "canvas",
  "frame",
  "element",
  "asset",
  "video",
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
    <Tabs
      value={filter}
      onValueChange={(value) => setFilter(value as typeof filter)}
      className="mt-6 w-full min-w-0 max-w-[88rem] gap-3 sm:mt-8"
    >
      <div className="overflow-x-auto [scrollbar-width:none]">
        <TabsList aria-label={t("publicFeed")} className="w-max">
          {FILTERS.map((id) => (
            <TabsTrigger key={id} value={id} className="flex-none">
              {t(`feedFilter.${id}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      <TabsContent value={filter} className="min-w-0">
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
      </TabsContent>

      <PublicWorkViewer
        item={active}
        items={items}
        open={Boolean(active)}
        onOpenChange={(open) => {
          if (!open) setActive(null);
        }}
        onSelect={setActive}
      />
    </Tabs>
  );
}
