"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { GridIcon as LayoutGrid } from "@/components/icons/grid";
import { ListIcon as List } from "@/components/icons/list";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { SearchIcon as Search } from "@/components/icons/search";
import { useTranslations } from "next-intl";

import {
  isCommunityAspect,
  isCommunityCategory,
  isCommunityLength,
  matchesCommunityLength,
  type CommunitySortId,
} from "@/lib/community/categories";
import { useCommunityProjects } from "@/lib/studio/queries";
import { AuthModal } from "@/components/auth";
import {
  COMMUNITY_DEFAULT_FILTERS,
  CommunityBrowseFiltersBar,
  type CommunityBrowseFilters,
} from "@/components/studio/browse/community-browse-filters";
import { CommunityDiscovery } from "@/components/studio/browse/community-discovery";
import { CommunityExploreCards } from "@/components/studio/browse/community-explore-cards";
import { CommunityMasonry } from "@/components/studio/browse/community-masonry";
import { CommunityRows } from "@/components/studio/browse/community-rows";
import { CommunityPreviewDialog } from "@/components/studio/dialogs/community-preview-dialog";
import {
  StudioContent,
  StudioContentBody,
  studioPageBodyClass,
  studioPageSubClass,
  studioPageTitleClass,
} from "@/components/studio/ui/studio-content";
import { controlH } from "@/components/ui/control";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const SORT_IDS = new Set<CommunitySortId>([
  "newest",
  "updated",
  "oldest",
  "alphabetical",
  "likes",
]);

function filtersFromSearchParams(
  params: URLSearchParams,
): CommunityBrowseFilters {
  const categoryRaw = params.get("category")?.trim() ?? "";
  const aspectRaw = params.get("aspect")?.trim() ?? "";
  const lengthRaw = params.get("length")?.trim() ?? "";
  const sortRaw = params.get("sort")?.trim() ?? "";
  const starredRaw = params.get("starred")?.trim() ?? "";

  return {
    category:
      categoryRaw === "all" || isCommunityCategory(categoryRaw)
        ? categoryRaw || "all"
        : COMMUNITY_DEFAULT_FILTERS.category,
    aspect: isCommunityAspect(aspectRaw)
      ? aspectRaw
      : COMMUNITY_DEFAULT_FILTERS.aspect,
    length: isCommunityLength(lengthRaw)
      ? lengthRaw
      : COMMUNITY_DEFAULT_FILTERS.length,
    sort: SORT_IDS.has(sortRaw as CommunitySortId)
      ? (sortRaw as CommunitySortId)
      : COMMUNITY_DEFAULT_FILTERS.sort,
    starred:
      starredRaw === "1" ||
      starredRaw === "true" ||
      starredRaw === "starred",
  };
}

export function StudioCommunity() {
  const t = useTranslations("studio.browse");
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"cards" | "rows">("cards");
  const [filters, setFilters] = useState<CommunityBrowseFilters>(() =>
    filtersFromSearchParams(searchParams),
  );
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    setFilters(filtersFromSearchParams(searchParams));
  }, [searchParams]);

  const deferredSearch = useDeferredValue(search.trim());
  const query = useCommunityProjects(
    {
      search: deferredSearch || undefined,
      category: filters.category,
      aspectRatio: filters.aspect,
      sort: filters.sort,
      bookmarked: filters.starred || undefined,
    },
    true,
  );
  const raw = query.data?.projects ?? [];
  const projects = useMemo(
    () =>
      raw.filter((item) =>
        matchesCommunityLength(item.slideCount, filters.length),
      ),
    [raw, filters.length],
  );
  const loading = query.isFetching && !query.data;
  const hasFilters =
    Boolean(search.trim()) ||
    filters.category !== "all" ||
    filters.aspect !== "all" ||
    filters.length !== "all" ||
    filters.starred;
  /** Unfiltered browse → discovery shelves; search/filters → flat list. */
  const discoveryMode = !hasFilters && filters.sort === "newest";

  return (
    <StudioContent>
      <StudioContentBody className={studioPageBodyClass}>
        <div className="mb-6">
          <h1 className={studioPageTitleClass}>{t("community")}</h1>
          <p className={studioPageSubClass}>{t("communitySub")}</p>
        </div>

        <div className="mb-5 flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div className="relative w-full sm:max-w-lg sm:min-w-[18rem] sm:flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchCommunity")}
              className="w-full rounded-md border-none bg-muted/40 pr-4 pl-10 text-[13px] shadow-none placeholder:text-muted-foreground/70 focus:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/20"
            />
          </div>

          <div className="flex min-w-0 items-center gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:ml-auto sm:overflow-visible">
            <CommunityBrowseFiltersBar
              value={filters}
              onChange={setFilters}
              className="shrink-0 flex-nowrap"
            />

            {!discoveryMode ? (
              <div
                className={cn(
                  "flex shrink-0 items-center gap-0.5 rounded-md bg-muted/40 p-1",
                  controlH,
                )}
              >
                <button
                  type="button"
                  onClick={() => setView("cards")}
                  aria-label={t("cardsView")}
                  className={cn(
                    "flex aspect-square h-full items-center justify-center rounded-md transition-colors",
                    view === "cards"
                      ? "bg-background text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <LayoutGrid className="size-5 stroke-[1.5]" />
                </button>
                <button
                  type="button"
                  onClick={() => setView("rows")}
                  aria-label={t("rowsView")}
                  className={cn(
                    "flex aspect-square h-full items-center justify-center rounded-md transition-colors",
                    view === "rows"
                      ? "bg-background text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <List className="size-5 stroke-[1.5]" />
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {loading && projects.length === 0 ? (
          <div className="flex justify-center py-20">
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          </div>
        ) : projects.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-[22px] text-foreground">
              {filters.starred
                ? t("noStarredTemplates")
                : hasFilters
                  ? t("nothingMatches")
                  : t("nothingInCommunity")}
            </p>
            <p className="mt-2 text-[13px] text-muted-foreground">
              {filters.starred ? t("starredTemplatesHint") : t("publishHint")}
            </p>
          </div>
        ) : discoveryMode ? (
          <CommunityDiscovery projects={projects} onOpen={setPreviewId} />
        ) : view === "rows" ? (
          <CommunityRows items={projects} onOpen={setPreviewId} />
        ) : (
          <CommunityMasonry items={projects} onOpen={setPreviewId} />
        )}

        <CommunityPreviewDialog
          projectId={previewId}
          open={Boolean(previewId)}
          onOpenChange={(next) => {
            if (!next) setPreviewId(null);
          }}
          onAuthRequired={() => setAuthOpen(true)}
          onSelectProject={setPreviewId}
        />
        <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
      </StudioContentBody>
    </StudioContent>
  );
}
