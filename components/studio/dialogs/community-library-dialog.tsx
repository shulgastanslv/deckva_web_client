"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CompassIcon as Compass } from "@/components/icons/compass";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { SearchIcon as Search } from "@/components/icons/search";
import { UsersIcon as Users } from "@/components/icons/users";
import { XIcon as X } from "@/components/icons/x";

import type { CommunityProjectListItem } from "@/actions/community";
import {
  CommunityFiltersPanel,
  type CommunityFilters,
} from "@/components/studio/browse/community-filters-panel";
import { SlideStackPreview } from "@/components/studio/browse/slide-stack-preview";
import { studioBoardPanelClass } from "@/components/studio/browse/studio-board-layout";
import { CommunityPreviewDialog } from "@/components/studio/dialogs/community-preview-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { matchesCommunityLength } from "@/lib/community/categories";
import { useCommunityProjects } from "@/lib/studio/queries";
import { trackEvent } from "@/lib/analytics";

const DEFAULT_FILTERS: CommunityFilters = {
  aspect: "all",
  categories: [],
  length: "all",
  sort: "likes",
  starred: false,
};

function TemplateCard({
  item,
  onOpen,
}: {
  item: CommunityProjectListItem;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex w-full min-w-0 cursor-pointer flex-col gap-2 text-left transition-opacity duration-200 hover:opacity-90"
    >
      <span className="transition-transform duration-200 group-hover:scale-[0.985] group-active:scale-[0.97]">
        <SlideStackPreview
          urls={item.thumbnail ? [item.thumbnail] : []}
          slideCount={item.slideCount}
          aspectRatio={item.aspectRatio || "4:5"}
          empty={
            <span className="line-clamp-4 text-[13px] font-medium leading-snug text-muted-foreground">
              {item.title}
            </span>
          }
        />
      </span>
      <span className="flex min-w-0 items-center gap-1.5 px-0.5">
        <Compass className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
        <span className="truncate text-[13px] font-medium leading-5 tracking-tight text-foreground transition-colors duration-200 group-hover:text-foreground/70">
          {item.title}
        </span>
      </span>
    </button>
  );
}

function TemplateGrid({
  items,
  onOpen,
}: {
  items: CommunityProjectListItem[];
  onOpen: (id: string) => void;
}) {
  return (
    <div className={studioBoardPanelClass()}>
      {items.map((item) => (
        <TemplateCard
          key={item.id}
          item={item}
          onOpen={() => onOpen(item.id)}
        />
      ))}
    </div>
  );
}

export function CommunityLibraryDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("studio.templateLibrary");
  const tb = useTranslations("studio.browse");
  const ts = useTranslations("studio");
  const tc = useTranslations("common");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<CommunityFilters>(DEFAULT_FILTERS);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const deferredSearch = useDeferredValue(search.trim());
  const query = useCommunityProjects(
    {
      search: deferredSearch || undefined,
      categories: filters.categories.length > 0 ? filters.categories : undefined,
      aspectRatio: filters.aspect,
      sort: filters.sort,
      bookmarked: filters.starred || undefined,
    },
    open,
  );

  const projects = useMemo(() => {
    const raw = query.data?.projects ?? [];
    return raw.filter((item) =>
      matchesCommunityLength(item.slideCount, filters.length),
    );
  }, [query.data?.projects, filters.length]);

  const loading = query.isFetching && !query.data;
  const hasQuery =
    Boolean(deferredSearch) ||
    filters.categories.length > 0 ||
    filters.aspect !== "all" ||
    filters.length !== "all" ||
    filters.starred;

  const suggested = useMemo(
    () => (hasQuery ? [] : projects.slice(0, 8)),
    [hasQuery, projects],
  );
  const more = useMemo(
    () => (hasQuery ? projects : projects.slice(8)),
    [hasQuery, projects],
  );

  const resetAndClose = () => {
    onOpenChange(false);
  };

  const openPreview = (id: string) => {
    trackEvent("studio_template_library", { action: "open", projectId: id });
    setPreviewId(id);
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) {
            setPreviewId(null);
            setSearch("");
            setFilters(DEFAULT_FILTERS);
          }
          onOpenChange(next);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="flex h-[min(52rem,calc(100dvh-1.5rem))] w-[min(72rem,calc(100%-1rem))] max-w-[calc(100%-1rem)] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-[min(72rem,calc(100%-2rem))]"
        >
          <DialogTitle className="sr-only">{t("title")}</DialogTitle>
          <DialogDescription className="sr-only">
            {t("description")}
          </DialogDescription>

          <div className="flex shrink-0 items-center gap-3 border-b border-border/50 px-4 py-3 sm:px-5">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 stroke-[1.5] text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("searchPlaceholder")}
                className="bg-muted/40 pr-9 pl-9"
                autoFocus
              />
              {search.trim() ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label={t("clearSearch")}
                  className="absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                >
                  <X className="size-3.5 stroke-[1.5]" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="flex min-h-0 flex-1">
            <aside className="hidden w-[15.5rem] shrink-0 flex-col border-r border-border/50 md:flex">
              <div className="shrink-0 space-y-1 px-3 pt-3 pb-2">
                <p className="px-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                  {t("browse")}
                </p>
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-md bg-primary/10 px-2.5 py-2 text-left text-[13px] font-normal text-primary"
                >
                  <Compass className="size-5 shrink-0 stroke-[1.5]" />
                  <span className="min-w-0 flex-1 truncate">{t("explore")}</span>
                </button>
                <Link
                  href="/studio/community"
                  onClick={() => {
                    trackEvent("studio_template_library", {
                      action: "open_page",
                    });
                    resetAndClose();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] font-normal text-foreground/80 transition-colors hover:bg-muted/40 hover:text-foreground"
                >
                  <Users className="size-5 shrink-0 stroke-[1.5] text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate">
                    {tb("community")}
                  </span>
                </Link>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden px-3 pb-3">
                <CommunityFiltersPanel
                  value={filters}
                  onChange={setFilters}
                  className="h-full"
                />
              </div>
            </aside>

            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
              <div className="mb-5 md:hidden">
                <CommunityFiltersPanel
                  value={filters}
                  onChange={setFilters}
                />
              </div>
              {loading ? (
                <div className="flex justify-center py-20">
                  <Loader2 className="size-5 animate-spin text-muted-foreground" />
                </div>
              ) : projects.length === 0 ? (
                <p className="py-16 text-center text-[13px] text-muted-foreground">
                  {hasQuery ? ts("nothingFound") : t("empty")}
                </p>
              ) : hasQuery ? (
                <section>
                  <h3 className="mb-4 text-[15px] font-medium tracking-tight text-foreground">
                    {t("results", { n: projects.length })}
                  </h3>
                  <TemplateGrid items={projects} onOpen={openPreview} />
                </section>
              ) : (
                <div className="space-y-8">
                  {suggested.length > 0 ? (
                    <section>
                      <h3 className="mb-4 text-[15px] font-medium tracking-tight text-foreground">
                        {t("suggested")}
                      </h3>
                      <TemplateGrid items={suggested} onOpen={openPreview} />
                    </section>
                  ) : null}
                  {more.length > 0 ? (
                    <section>
                      <h3 className="mb-4 text-[15px] font-medium tracking-tight text-foreground">
                        {t("more")}
                      </h3>
                      <TemplateGrid items={more} onOpen={openPreview} />
                    </section>
                  ) : null}
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="shrink-0 sm:justify-end">
            <Button variant="secondary" onClick={resetAndClose}>
              {tc("cancel")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CommunityPreviewDialog
        projectId={previewId}
        open={Boolean(previewId)}
        onOpenChange={(next) => {
          if (!next) setPreviewId(null);
        }}
        onSelectProject={setPreviewId}
      />
    </>
  );
}
