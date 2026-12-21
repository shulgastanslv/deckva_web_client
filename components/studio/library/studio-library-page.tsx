"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  setCanvasPinned,
  trashCanvas,
  type CanvasListItem,
} from "@/actions/canvas";
import { ClockIcon as Clock } from "@/components/icons/clock";
import { FoldersIcon as Folders } from "@/components/icons/folders";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { SearchIcon as Search } from "@/components/icons/search";
import { StarIcon as Star } from "@/components/icons/star";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { UserIcon as User } from "@/components/icons/user";
import {
  StudioCanvasPreview,
  StudioProjectCard,
  studioProjectGrid,
} from "@/components/studio/library/studio-masonry-card";
import {
  GammaPageShell,
  gammaMainPad,
  gammaSideNav,
  gammaSideNavItem,
  gammaSideTitle,
} from "@/components/studio/ui/gamma-page-shell";
import {
  StudioListToolbar,
  type StudioSortKey,
  type StudioViewMode,
} from "@/components/studio/ui/studio-list-toolbar";
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import { Button } from "@/components/ui/button";
import { controlH } from "@/components/ui/control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { localizedCanvasTitle } from "@/lib/studio/canvas-title";
import { formatLibraryDate } from "@/lib/studio/library-format";
import {
  useInvalidateCanvasesOnEvent,
  useUserCanvases,
} from "@/lib/studio/queries";
import { recentRankMap } from "@/lib/studio/recently-viewed";
import { studioEditorPath } from "@/lib/keys";
import { cn } from "@/lib/utils";
import { emitCanvasesChanged } from "@/store/events";

type LibraryNav = "all" | "recent" | "mine" | "starred";

function canvasEditorPath(id: string) {
  return studioEditorPath(id);
}

function compareCanvases(
  a: CanvasListItem,
  b: CanvasListItem,
  sort: StudioSortKey,
  asc: boolean,
  recent: Map<string, number>,
) {
  let cmp = 0;
  if (sort === "alphabetical") {
    cmp = a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
  } else if (sort === "lastCreated") {
    cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  } else if (sort === "lastOpened") {
    const ra = recent.has(a.id) ? -recent.get(a.id)! : Number.NEGATIVE_INFINITY;
    const rb = recent.has(b.id) ? -recent.get(b.id)! : Number.NEGATIVE_INFINITY;
    cmp = ra - rb;
    if (cmp === 0) {
      cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
    }
  } else {
    cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
  }
  return asc ? cmp : -cmp;
}

function browseFilterClass(active: boolean) {
  return cn(
    controlH,
    "inline-flex items-center gap-2 rounded-md px-3 text-[13px] font-normal transition-colors",
    active
      ? "bg-muted/60 text-foreground"
      : "text-muted-foreground hover:bg-muted/40 hover:text-foreground",
  );
}

export function StudioLibraryPage() {
  const t = useTranslations("studio.browse");
  const tn = useTranslations("studio.nav");
  const tMenu = useTranslations("studio.canvasMenu");
  const tc = useTranslations("common");
  const locale = useLocale();
  const { status } = useSession();
  const signedIn = status === "authenticated";

  const [view, setView] = useState<StudioViewMode>("grid");
  const [nav, setNav] = useState<LibraryNav>("recent");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [sort, setSort] = useState<StudioSortKey>("lastEdited");
  const [sortAsc, setSortAsc] = useState(false);
  const [recentTick, setRecentTick] = useState(0);

  useInvalidateCanvasesOnEvent();
  const canvasesQuery = useUserCanvases(signedIn, 100, "active");

  useEffect(() => {
    const onFocus = () => setRecentTick((n) => n + 1);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const recent = useMemo(() => {
    void recentTick;
    return recentRankMap();
  }, [recentTick]);

  const filtered = useMemo(() => {
    let rows = canvasesQuery.data ?? [];
    if (nav === "starred") rows = rows.filter((row) => row.pinned);
    if (nav === "recent") {
      rows = rows.filter((row) => recent.has(row.id));
    }
    const q = query.trim().toLowerCase();
    if (q) {
      rows = rows.filter((row) =>
        localizedCanvasTitle(row.title, tc("untitledCarousel"))
          .toLowerCase()
          .includes(q),
      );
    }
    const sorted = [...rows].sort((a, b) =>
      compareCanvases(a, b, sort, sortAsc, recent),
    );
    if (nav === "recent") {
      return sorted.sort((a, b) => {
        const ra = recent.get(a.id) ?? Number.POSITIVE_INFINITY;
        const rb = recent.get(b.id) ?? Number.POSITIVE_INFINITY;
        return ra - rb;
      });
    }
    return sorted;
  }, [canvasesQuery.data, nav, query, recent, sort, sortAsc, tc]);

  const moveToTrash = async (id: string) => {
    setBusyId(id);
    try {
      const result = await trashCanvas(id);
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      emitCanvasesChanged();
    } finally {
      setBusyId(null);
    }
  };

  const toggleStar = async (row: CanvasListItem) => {
    setBusyId(row.id);
    try {
      const result = await setCanvasPinned({ id: row.id, pinned: !row.pinned });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      emitCanvasesChanged();
    } finally {
      setBusyId(null);
    }
  };

  const titleOf = (row: CanvasListItem) =>
    localizedCanvasTitle(row.title, tc("untitledCarousel"));

  const metaOf = (row: CanvasListItem) => {
    const when = formatLibraryDate(row.updatedAt, locale);
    if (nav === "recent" && recent.has(row.id)) {
      return t("metaViewed", { when });
    }
    return t("metaEdited", { when });
  };

  const navItems: {
    id: LibraryNav;
    label: string;
    icon: typeof Folders;
  }[] = [
    { id: "all", label: t("navAll"), icon: Folders },
    { id: "recent", label: t("navRecent"), icon: Clock },
    { id: "mine", label: t("navMine"), icon: User },
    { id: "starred", label: t("navFavorites"), icon: Star },
  ];

  const sortOptions = [
    { id: "lastEdited" as const, label: t("sortLastEdited") },
    { id: "lastOpened" as const, label: t("sortLastOpened") },
    { id: "lastCreated" as const, label: t("sortLastCreated") },
    { id: "alphabetical" as const, label: t("sortAlphabetical") },
  ];

  const cardMenu = (row: CanvasListItem) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={tMenu("more")}
          className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted/50 hover:text-foreground"
        >
          <MoreHorizontal className="size-4 stroke-[1.5]" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-56 rounded-2xl border-0 bg-popover p-1.5 shadow-sm dark:border dark:border-border/50"
      >
        <DropdownMenuItem
          className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
          disabled={busyId === row.id}
          onSelect={() => void toggleStar(row)}
        >
          <Star className="size-5 stroke-[1.5]" />
          {row.pinned ? tMenu("unstar") : tMenu("star")}
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal text-destructive focus:bg-muted/50 focus:text-destructive"
          disabled={busyId === row.id}
          onSelect={() => void moveToTrash(row.id)}
        >
          <Trash className="size-5 stroke-[1.5]" />
          {t("moveToTrash")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <GammaPageShell
      mobileNavLabel={tn("browse")}
    >
      <div className={gammaMainPad}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={browseFilterClass(nav === id)}
                onClick={() => setNav(id)}
              >
                <Icon className="size-5 shrink-0 stroke-[1.5]" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              className={cn(
                controlH,
                "flex w-[min(100%,14rem)] items-center gap-2 rounded-md bg-muted/40 px-3",
              )}
            >
              <Search className="size-5 shrink-0 stroke-[1.5] text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("searchLibrary")}
                aria-label={t("searchLibrary")}
                className="min-w-0 flex-1 bg-transparent text-[13px] font-normal outline-none placeholder:text-muted-foreground"
              />
            </label>
            <StudioListToolbar
              sort={sort}
              sortOptions={sortOptions}
              onSortChange={setSort}
              sortAsc={sortAsc}
              onSortAscChange={setSortAsc}
              view={view}
              onViewChange={setView}
              gridLabel={t("grid")}
              listLabel={t("list")}
              sortDirectionLabel={t("sortDirection")}
            />
          </div>
        </div>

        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : canvasesQuery.isLoading ? (
          <p className="text-[14px] text-muted-foreground">{tc("loading")}</p>
        ) : filtered.length === 0 ? (
          <StudioEmptyState
            illustration={query.trim() ? "search" : "chats"}
            title={
              query.trim()
                ? t("nothingMatches")
                : nav === "starred"
                  ? t("noStarred")
                  : nav === "recent"
                    ? t("noRecent")
                    : t("noCanvases")
            }
            description={
              query.trim()
                ? t("tryAnotherSearch")
                : nav === "recent"
                  ? t("recentHint")
                  : t("generateHint")
            }
            action={
              !query.trim() && nav !== "starred" && nav !== "recent" ? (
                <Button type="button" asChild className="gap-1.5">
                  <Link href="/studio">
                    <Plus className="size-5 stroke-[1.5]" />
                    {t("newCanvas")}
                  </Link>
                </Button>
              ) : undefined
            }
          />
        ) : view === "grid" ? (
          <ul className={studioProjectGrid}>
            {filtered.map((row) => (
              <li key={row.id} className="min-w-0">
                <StudioProjectCard
                  href={canvasEditorPath(row.id)}
                  canvasId={row.id}
                  title={titleOf(row)}
                  meta={metaOf(row)}
                  isPublic={row.isPublic}
                  starred={row.pinned}
                  starLabel={row.pinned ? tMenu("unstar") : tMenu("star")}
                  privateLabel={t("privacyPrivate")}
                  publicLabel={t("privacyPublic")}
                  onToggleStar={() => void toggleStar(row)}
                  starDisabled={busyId === row.id}
                  menu={cardMenu(row)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="divide-y divide-border/40">
            {filtered.map((row) => (
              <li
                key={row.id}
                className="group flex items-center gap-3 rounded-md px-1 py-2.5 hover:bg-muted/40"
              >
                <Link
                  href={canvasEditorPath(row.id)}
                  aria-label={`${t("editCanvas")}: ${titleOf(row)}`}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
                >
                  <StudioCanvasPreview
                    canvasId={row.id}
                    className="size-12 shrink-0 rounded-md"
                    aspectClassName="aspect-square"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] text-foreground">
                      {titleOf(row)}
                    </p>
                    <p className="truncate text-[12px] text-muted-foreground">
                      {metaOf(row)}
                    </p>
                  </div>
                </Link>
                <button
                  type="button"
                  disabled={busyId === row.id}
                  aria-label={row.pinned ? tMenu("unstar") : tMenu("star")}
                  onClick={() => void toggleStar(row)}
                  className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-muted/50 hover:text-foreground group-hover:opacity-100"
                >
                  <Star
                    className={cn(
                      "size-4 stroke-[1.5]",
                      row.pinned && "text-foreground",
                    )}
                    active={row.pinned}
                  />
                </button>
                <button
                  type="button"
                  disabled={busyId === row.id}
                  aria-label={t("moveToTrash")}
                  onClick={() => void moveToTrash(row.id)}
                  className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-muted/50 hover:text-destructive group-hover:opacity-100"
                >
                  <Trash className="size-4 stroke-[1.5]" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </GammaPageShell>
  );
}
