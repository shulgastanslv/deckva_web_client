"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  getCanvasPreview,
  trashCanvas,
  type CanvasListItem,
} from "@/actions/canvas";
import { Grid2x2Icon as Grid2x2 } from "@/components/icons/grid-2x2";
import { LayoutListIcon as LayoutList } from "@/components/icons/layout-list";
import { SearchIcon as Search } from "@/components/icons/search";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { controlH, controlSize } from "@/components/ui/control";
import { formatLibraryDate } from "@/lib/studio/library-format";
import {
  useInvalidateCanvasesOnEvent,
  useUserCanvases,
} from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

type ViewMode = "grid" | "list";

function canvasEditorPath(id: string) {
  return `/studio/editor?canvas=${encodeURIComponent(id)}`;
}

function CanvasThumb({
  canvasId,
  className,
}: {
  canvasId: string;
  className?: string;
}) {
  const previewQuery = useQuery({
    queryKey: ["studio", "canvas-preview", canvasId],
    queryFn: async () => {
      const result = await getCanvasPreview({ id: canvasId });
      if (!result.success) throw new Error("preview failed");
      return result.previewUrls;
    },
    staleTime: 60_000,
  });
  const url = previewQuery.data?.[0] ?? null;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-muted/50",
        className,
      )}
    >
      {url ? (
        // Dynamic CDN / data URLs from canvas JSON.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="size-full object-cover" />
      ) : (
        <div
          className={cn(
            "size-full bg-muted/60",
            previewQuery.isLoading && "animate-pulse",
          )}
        />
      )}
    </div>
  );
}

export function StudioLibraryPage() {
  const t = useTranslations("studio.browse");
  const tn = useTranslations("studio.nav");
  const tc = useTranslations("common");
  const locale = useLocale();
  const { status } = useSession();
  const signedIn = status === "authenticated";

  const [view, setView] = useState<ViewMode>("grid");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useInvalidateCanvasesOnEvent();
  const canvasesQuery = useUserCanvases(signedIn, 100, "active");

  const filtered = useMemo(() => {
    const rows = canvasesQuery.data ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      (row.title.trim() || tc("untitledCarousel")).toLowerCase().includes(q),
    );
  }, [canvasesQuery.data, query, tc]);

  const moveToTrash = async (id: string) => {
    setBusyId(id);
    try {
      const result = await trashCanvas(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      window.dispatchEvent(new CustomEvent("core:canvases-changed"));
    } finally {
      setBusyId(null);
    }
  };

  const titleOf = (row: CanvasListItem) =>
    row.title.trim() || tc("untitledCarousel");

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 overflow-y-auto px-5 py-6 sm:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="min-w-0 flex-1 text-[28px] font-semibold tracking-tight text-foreground">
            {tn("library")}
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-0.5 rounded-md bg-muted/40 p-0.5">
              <button
                type="button"
                aria-label={t("gridView")}
                aria-pressed={view === "grid"}
                onClick={() => setView("grid")}
                className={cn(
                  controlSize,
                  "inline-flex items-center justify-center rounded-md text-muted-foreground transition-colors",
                  view === "grid"
                    ? "bg-background text-foreground"
                    : "hover:text-foreground",
                )}
              >
                <Grid2x2 className="size-5 stroke-[1.5]" />
              </button>
              <button
                type="button"
                aria-label={t("listView")}
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
                className={cn(
                  controlSize,
                  "inline-flex items-center justify-center rounded-md text-muted-foreground transition-colors",
                  view === "list"
                    ? "bg-background text-foreground"
                    : "hover:text-foreground",
                )}
              >
                <LayoutList className="size-5 stroke-[1.5]" />
              </button>
            </div>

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
          </div>
        </div>

        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">
            {tc("signIn")}
          </p>
        ) : canvasesQuery.isLoading ? (
          <p className="text-[14px] text-muted-foreground">{tc("loading")}</p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-16 text-center">
            <p className="text-[15px] font-normal text-foreground">
              {query.trim() ? t("nothingMatches") : t("noCanvases")}
            </p>
            <p className="max-w-sm text-[13px] text-muted-foreground">
              {query.trim() ? t("tryAnotherSearch") : t("generateHint")}
            </p>
          </div>
        ) : view === "grid" ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((row) => (
              <li key={row.id} className="group relative">
                <Link
                  href={canvasEditorPath(row.id)}
                  aria-label={`${t("editCanvas")}: ${titleOf(row)}`}
                  className="flex flex-col gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
                >
                  <CanvasThumb
                    canvasId={row.id}
                    className="aspect-[4/5] w-full"
                  />
                  <span className="truncate px-0.5 text-[13px] font-normal text-foreground">
                    {titleOf(row)}
                  </span>
                </Link>
                <button
                  type="button"
                  disabled={busyId === row.id}
                  aria-label={t("moveToTrash")}
                  onClick={() => void moveToTrash(row.id)}
                  className={cn(
                    "absolute right-2 top-2 inline-flex size-8 items-center justify-center rounded-md bg-background/90 text-muted-foreground opacity-0 shadow-sm transition-opacity hover:text-destructive group-hover:opacity-100",
                  )}
                >
                  <Trash className="size-4 stroke-[1.5]" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="w-full">
            <div className="grid grid-cols-[minmax(0,1fr)_8rem_auto] gap-3 border-b border-border/40 px-1 pb-2 text-[12px] font-normal text-muted-foreground">
              <span>{t("colName")}</span>
              <span>{t("colModified")}</span>
              <span className="w-8" />
            </div>
            <ul className="divide-y divide-border/40">
              {filtered.map((row) => (
                <li
                  key={row.id}
                  className="group grid grid-cols-[minmax(0,1fr)_8rem_auto] items-center gap-3 px-1 py-2.5"
                >
                  <Link
                    href={canvasEditorPath(row.id)}
                    aria-label={`${t("editCanvas")}: ${titleOf(row)}`}
                    className="flex min-w-0 items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
                  >
                    <CanvasThumb
                      canvasId={row.id}
                      className="size-10 shrink-0"
                    />
                    <span className="min-w-0 truncate text-[13px] text-foreground">
                      {titleOf(row)}
                    </span>
                  </Link>
                  <span className="text-[13px] text-muted-foreground">
                    {formatLibraryDate(row.updatedAt, locale)}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    aria-label={t("moveToTrash")}
                    onClick={() => void moveToTrash(row.id)}
                    className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                  >
                    <Trash className="size-4 stroke-[1.5]" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
