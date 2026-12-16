"use client";

import { useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  deleteCanvas,
  emptyTrash,
  restoreCanvas,
  type CanvasListItem,
} from "@/actions/canvas";
import { ArchiveRestoreIcon as ArchiveRestore } from "@/components/icons/archive-restore";
import { ClockIcon as Clock } from "@/components/icons/clock";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { SearchIcon as Search } from "@/components/icons/search";
import { TrashIcon as Trash } from "@/components/icons/trash";
import {
  StudioCanvasPreview,
  StudioMasonryCard,
  studioMasonryItem,
  studioMasonryList,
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
import { Button } from "@/components/ui/button";
import { controlH, controlSize } from "@/components/ui/control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { messages } from "@/lib/messages";
import { formatLibraryDate } from "@/lib/studio/library-format";
import {
  useInvalidateCanvasesOnEvent,
  useUserCanvases,
} from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

type TrashNav = "all" | "recent";

export function StudioTrashPage() {
  const t = useTranslations("studio.browse");
  const tn = useTranslations("studio.nav");
  const tc = useTranslations("common");
  const tMenu = useTranslations("studio.canvasMenu");
  const locale = useLocale();
  const { status } = useSession();
  const signedIn = status === "authenticated";

  const [nav, setNav] = useState<TrashNav>("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [emptying, setEmptying] = useState(false);
  const [view, setView] = useState<StudioViewMode>("grid");
  const [sort, setSort] = useState<StudioSortKey>("lastEdited");
  const [sortAsc, setSortAsc] = useState(false);

  useInvalidateCanvasesOnEvent();
  const canvasesQuery = useUserCanvases(signedIn, 100, "trashed");

  const filtered = useMemo(() => {
    let rows = canvasesQuery.data ?? [];
    const q = query.trim().toLowerCase();
    if (q) {
      rows = rows.filter((row) =>
        (row.title.trim() || tc("untitledCarousel")).toLowerCase().includes(q),
      );
    }
    const sorted = [...rows].sort((a, b) => {
      let cmp = 0;
      if (sort === "alphabetical") {
        cmp = a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
      } else if (sort === "lastCreated") {
        cmp =
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else {
        const aTs = new Date(a.trashedAt ?? a.updatedAt).getTime();
        const bTs = new Date(b.trashedAt ?? b.updatedAt).getTime();
        cmp = aTs - bTs;
      }
      return sortAsc ? cmp : -cmp;
    });
    if (nav === "recent") {
      return sorted.slice(0, 12);
    }
    return sorted;
  }, [canvasesQuery.data, nav, query, sort, sortAsc, tc]);

  const titleOf = (row: CanvasListItem) =>
    row.title.trim() || tc("untitledCarousel");

  const restore = async (id: string) => {
    setBusyId(id);
    try {
      const result = await restoreCanvas(id);
      if (result.success === false) {
        toast.error(messages.errors.restoreCanvas);
        return;
      }
      window.dispatchEvent(new CustomEvent("core:canvases-changed"));
    } finally {
      setBusyId(null);
    }
  };

  const removeForever = async (id: string) => {
    setBusyId(id);
    try {
      const result = await deleteCanvas(id);
      if (result.success === false) {
        toast.error(messages.errors.deleteCanvas);
        return;
      }
      window.dispatchEvent(new CustomEvent("core:canvases-changed"));
    } finally {
      setBusyId(null);
    }
  };

  const clearAll = async () => {
    if (emptying || (canvasesQuery.data?.length ?? 0) === 0) return;
    setEmptying(true);
    try {
      const result = await emptyTrash();
      if (result.success === false) {
        toast.error(result.error || messages.errors.generic);
        return;
      }
      window.dispatchEvent(new CustomEvent("core:canvases-changed"));
    } finally {
      setEmptying(false);
    }
  };

  const navItems: { id: TrashNav; label: string; icon: typeof Trash }[] = [
    { id: "all", label: t("navAll"), icon: Trash },
    { id: "recent", label: t("navRecent"), icon: Clock },
  ];

  return (
    <GammaPageShell
      sidebar={
        <>
          <h1 className={gammaSideTitle}>{tn("trash")}</h1>
          <nav className={gammaSideNav}>
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={gammaSideNavItem(nav === id)}
                onClick={() => setNav(id)}
              >
                <Icon className="size-5 shrink-0 stroke-[1.5]" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </nav>
        </>
      }
    >
      <div className={gammaMainPad}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <Trash className="size-5 stroke-[1.5] text-muted-foreground" />
              <h2 className="text-[22px] font-semibold tracking-tight text-foreground">
                {tn("trash")}
              </h2>
            </div>
            <p className="text-[13px] text-muted-foreground">{t("trashSub")}</p>
          </div>
          <Button
            type="button"
            variant="destructive"
            disabled={
              !signedIn || emptying || (canvasesQuery.data?.length ?? 0) === 0
            }
            onClick={() => void clearAll()}
          >
            {t("emptyTrash")}
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            className={cn(
              controlH,
              "flex w-[min(100%,16rem)] items-center gap-2 rounded-md bg-muted/40 px-3",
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
            sortOptions={[
              { id: "lastEdited", label: t("sortLastEdited") },
              { id: "lastCreated", label: t("sortLastCreated") },
              { id: "alphabetical", label: t("sortAlphabetical") },
            ]}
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

        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : canvasesQuery.isLoading ? (
          <p className="text-[14px] text-muted-foreground">{tc("loading")}</p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-20 text-center">
            <p className="text-[15px] font-normal text-foreground">
              {query.trim() ? t("nothingMatches") : t("noTrash")}
            </p>
            <p className="max-w-sm text-[13px] text-muted-foreground">
              {query.trim() ? t("tryAnotherSearch") : t("trashHint")}
            </p>
          </div>
        ) : view === "grid" ? (
          <ul className={studioMasonryList}>
            {filtered.map((row) => (
              <li key={row.id} className={studioMasonryItem}>
                <StudioMasonryCard
                  canvasId={row.id}
                  title={titleOf(row)}
                  badge={formatLibraryDate(
                    row.trashedAt ?? row.updatedAt,
                    locale,
                  )}
                  menu={
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          aria-label={tMenu("restore")}
                          className={cn(
                            controlSize,
                            "absolute right-2 top-2 inline-flex items-center justify-center rounded-md bg-background/90 text-muted-foreground opacity-0 transition-opacity hover:bg-background hover:text-foreground group-hover:opacity-100 data-[state=open]:opacity-100",
                          )}
                        >
                          <MoreHorizontal className="size-5 stroke-[1.5]" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="min-w-44 rounded-2xl border-0 bg-popover p-1.5 shadow-sm dark:border dark:border-border/50"
                      >
                        <DropdownMenuItem
                          className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal"
                          disabled={busyId === row.id}
                          onSelect={() => void restore(row.id)}
                        >
                          <ArchiveRestore className="size-5 stroke-[1.5]" />
                          {tMenu("restore")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal text-destructive focus:bg-muted/50 focus:text-destructive"
                          disabled={busyId === row.id}
                          onSelect={() => void removeForever(row.id)}
                        >
                          <Trash className="size-5 stroke-[1.5]" />
                          {tMenu("deleteForever")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  }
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
                <StudioCanvasPreview
                  canvasId={row.id}
                  className="size-12 shrink-0"
                  aspectClassName="aspect-square"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] text-foreground">
                    {titleOf(row)}
                  </p>
                  <p className="truncate text-[12px] text-muted-foreground">
                    {formatLibraryDate(row.trashedAt ?? row.updatedAt, locale)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === row.id}
                  aria-label={tMenu("restore")}
                  onClick={() => void restore(row.id)}
                  className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-muted/50 hover:text-foreground group-hover:opacity-100"
                >
                  <ArchiveRestore className="size-4 stroke-[1.5]" />
                </button>
                <button
                  type="button"
                  disabled={busyId === row.id}
                  aria-label={tMenu("deleteForever")}
                  onClick={() => void removeForever(row.id)}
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
