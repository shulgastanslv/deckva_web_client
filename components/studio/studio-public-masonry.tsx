"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  listPublicFeed,
  type PublicFeedItem,
  type PublicFeedKind,
} from "@/actions/public-feed";
import { PublicWorkViewer } from "@/components/studio/public-work-viewer";
import { PublicWorksMasonry } from "@/components/studio/public-works-masonry";
import { PUBLIC_FEED_EVENT } from "@/hooks/use-selected-object";
import { cn } from "@/lib/utils";

const FILTERS: Array<"all" | PublicFeedKind> = [
  "all",
  "canvas",
  "frame",
  "element",
  "asset",
];

export function StudioPublicMasonry() {
  const t = useTranslations("studio.home");
  const [items, setItems] = useState<PublicFeedItem[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [active, setActive] = useState<PublicFeedItem | null>(null);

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

      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-[15px] font-normal text-foreground">
          {t("publicFeed")}
        </h3>
        <Link
          href="/studio/works"
          className="text-[13px] font-normal text-muted-foreground transition-colors hover:text-foreground"
        >
          {t("seeAllWorks")}
        </Link>
      </div>

      {visible.length === 0 ? (
        <p className="py-10 text-[13px] font-normal text-muted-foreground">
          {t("publicFeedEmpty")}
        </p>
      ) : (
        <PublicWorksMasonry
          items={visible}
          kindLabel={(kind) => t(`feedKind.${kind}`)}
          onOpen={setActive}
        />
      )}

      <PublicWorkViewer
        item={active}
        items={visible}
        open={Boolean(active)}
        onOpenChange={(open) => {
          if (!open) setActive(null);
        }}
        onSelect={setActive}
      />
    </section>
  );
}
