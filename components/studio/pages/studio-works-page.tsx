"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { parseAsString, parseAsStringEnum, useQueryState } from "nuqs";

import {
  type PublicFeedItem,
  type PublicFeedKind,
} from "@/actions/public-feed";
import { CheckIcon as Check } from "@/components/icons/check";
import { ListFilterIcon as ListFilter } from "@/components/icons/list-filter";
import { SearchIcon as Search } from "@/components/icons/search";
import { PublicWorkViewer } from "@/components/studio/public-work-viewer";
import { PublicWorksMasonry } from "@/components/studio/public-works-masonry";
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import {
  StudioPageFrame,
  studioPageHeader,
  studioPageSubtitle,
  studioPageTitle,
} from "@/components/studio/ui/page-ui";
import { Button } from "@/components/ui/button";
import { controlSize } from "@/components/ui/control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { UrlParam } from "@/lib/keys";
import {
  usePublicFeedItemQuery,
  usePublicFeedQuery,
} from "@/lib/studio/query-hooks";
import { cn } from "@/lib/utils";

const FILTERS: Array<"all" | "mine" | PublicFeedKind> = [
  "all",
  "mine",
  "canvas",
  "frame",
  "element",
  "asset",
  "video",
];

export function StudioWorksPage() {
  const t = useTranslations("studio.works");
  const tHome = useTranslations("studio.home");
  const tc = useTranslations("common");
  const { data: session } = useSession();
  const [filter, setFilter] = useQueryState(
    UrlParam.filter,
    parseAsStringEnum([...FILTERS]).withDefault("all"),
  );
  const feedQuery = usePublicFeedQuery(120, true, undefined, filter === "mine");
  const items = useMemo(() => feedQuery.data ?? [], [feedQuery.data]);
  const loading = feedQuery.isLoading;
  const [query, setQuery] = useQueryState(
    UrlParam.q,
    parseAsString.withDefault(""),
  );
  const [active, setActive] = useState<PublicFeedItem | null>(null);
  const [deepLink, setDeepLink] = useState<{
    kind: PublicFeedKind;
    id: string;
  } | null>(null);

  useEffect(() => {
    if (loading) return;
    const raw = new URLSearchParams(window.location.search).get(UrlParam.work);
    if (!raw) return;
    const split = raw.indexOf(":");
    if (split <= 0) return;
    const kind = raw.slice(0, split);
    const id = raw.slice(split + 1).trim();
    if (
      (kind !== "asset" &&
        kind !== "frame" &&
        kind !== "element" &&
        kind !== "canvas") ||
      !id
    ) {
      return;
    }
    const found = items.find((row) => row.kind === kind && row.id === id);
    if (found) {
      setActive(found);
      return;
    }
    setDeepLink({ kind, id });
  }, [items, loading]);

  const deepLinkQuery = usePublicFeedItemQuery(
    deepLink?.kind ?? null,
    deepLink?.id ?? null,
    Boolean(deepLink),
  );

  useEffect(() => {
    if (deepLinkQuery.data) setActive(deepLinkQuery.data);
  }, [deepLinkQuery.data]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === "mine" && item.authorId !== session?.user?.id) return false;
      if (filter !== "all" && filter !== "mine" && item.kind !== filter) {
        return false;
      }
      if (!q) return true;
      const hay = `${item.title} ${item.authorName ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [filter, items, query, session?.user?.id]);

  return (
    <StudioPageFrame>
      <div className={studioPageHeader}>
        <div>
          <h1 className={studioPageTitle}>{t("title")}</h1>
          <p className={cn(studioPageSubtitle, "mt-1")}>{t("subtitle")}</p>
        </div>
        <Button asChild>
          <Link href="/studio">{t("create")}</Link>
        </Button>
      </div>

      <div className="flex items-center gap-1.5">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 stroke-[1.5] text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => void setQuery(event.target.value)}
            placeholder={t("search")}
            className="pl-10"
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={t("filter")}
              className={cn(
                controlSize,
                "inline-flex items-center justify-center rounded-md transition-colors",
                filter === "all"
                  ? "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                  : "bg-muted/60 text-foreground",
              )}
            >
              <ListFilter className="size-5 stroke-[1.5]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44 rounded-2xl p-1.5">
            {FILTERS.map((id) => (
              <DropdownMenuItem
                key={id}
                className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal"
                onSelect={() => void setFilter(id)}
              >
                <span className="flex-1">
                  {id === "mine" ? t("mine") : tHome(`feedFilter.${id}`)}
                </span>
                {filter === id ? (
                  <Check className="size-4 stroke-[1.5]" />
                ) : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {loading ? (
        <p className="text-[13px] font-normal text-muted-foreground">
          {tc("loading")}
        </p>
      ) : visible.length === 0 ? (
        <StudioEmptyState
          illustration={
            query.trim() || filter !== "all" ? "search" : undefined
          }
          title={query.trim() || filter !== "all" ? t("nothingMatches") : t("empty")}
          description={
            query.trim() || filter !== "all" ? t("nothingMatchesHint") : t("emptyHint")
          }
        />
      ) : (
        <PublicWorksMasonry
          items={visible}
          kindLabel={(kind) => tHome(`feedKind.${kind}`)}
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
    </StudioPageFrame>
  );
}
