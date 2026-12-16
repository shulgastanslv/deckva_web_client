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
import { SearchIcon as Search } from "@/components/icons/search";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { Button } from "@/components/ui/button";
import { controlH } from "@/components/ui/control";
import { formatLibraryDate } from "@/lib/studio/library-format";
import {
  useInvalidateCanvasesOnEvent,
  useUserCanvases,
} from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

export function StudioTrashPage() {
  const t = useTranslations("studio.browse");
  const tn = useTranslations("studio.nav");
  const tc = useTranslations("common");
  const tMenu = useTranslations("studio.canvasMenu");
  const locale = useLocale();
  const { status } = useSession();
  const signedIn = status === "authenticated";

  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [emptying, setEmptying] = useState(false);

  useInvalidateCanvasesOnEvent();
  const canvasesQuery = useUserCanvases(signedIn, 100, "trashed");

  const filtered = useMemo(() => {
    const rows = canvasesQuery.data ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      (row.title.trim() || tc("untitledCarousel")).toLowerCase().includes(q),
    );
  }, [canvasesQuery.data, query, tc]);

  const titleOf = (row: CanvasListItem) =>
    row.title.trim() || tc("untitledCarousel");

  const restore = async (id: string) => {
    setBusyId(id);
    try {
      const result = await restoreCanvas(id);
      if (!result.success) {
        toast.error(t("errors.restoreCanvas"));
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
      if (!result.success) {
        toast.error(t("errors.deleteCanvas"));
        return;
      }
      window.dispatchEvent(new CustomEvent("core:canvases-changed"));
    } finally {
      setBusyId(null);
    }
  };

  const clearAll = async () => {
    if (emptying || filtered.length === 0) return;
    setEmptying(true);
    try {
      const result = await emptyTrash();
      if (!result.success) {
        toast.error(t("errors.emptyTrash"));
        return;
      }
      window.dispatchEvent(new CustomEvent("core:canvases-changed"));
    } finally {
      setEmptying(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 overflow-y-auto px-5 py-6 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
              {tn("trash")}
            </h1>
            <p className="text-[13px] text-muted-foreground">{t("trashSub")}</p>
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
            <Button
              type="button"
              variant="secondary"
              disabled={!signedIn || emptying || (canvasesQuery.data?.length ?? 0) === 0}
              onClick={() => void clearAll()}
            >
              {t("emptyTrash")}
            </Button>
          </div>
        </div>

        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : canvasesQuery.isLoading ? (
          <p className="text-[14px] text-muted-foreground">{tc("loading")}</p>
        ) : filtered.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-16 text-center">
            <p className="text-[15px] font-normal text-foreground">
              {query.trim() ? t("nothingMatches") : t("noTrash")}
            </p>
            <p className="max-w-sm text-[13px] text-muted-foreground">
              {query.trim() ? t("tryAnotherSearch") : t("trashHint")}
            </p>
          </div>
        ) : (
          <div className="w-full">
            <div className="grid grid-cols-[minmax(0,1fr)_8rem_auto] gap-3 border-b border-border/40 px-1 pb-2 text-[12px] font-normal text-muted-foreground">
              <span>{t("colName")}</span>
              <span>{t("colDeleted")}</span>
              <span className="w-[5.5rem]" />
            </div>
            <ul className="divide-y divide-border/40">
              {filtered.map((row) => (
                <li
                  key={row.id}
                  className="grid grid-cols-[minmax(0,1fr)_8rem_auto] items-center gap-3 px-1 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="min-w-0 truncate text-[13px] text-foreground">
                      {titleOf(row)}
                    </span>
                  </div>
                  <span className="text-[13px] text-muted-foreground">
                    {formatLibraryDate(
                      row.trashedAt ?? row.updatedAt,
                      locale,
                    )}
                  </span>
                  <div className="flex w-[5.5rem] items-center justify-end gap-0.5">
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      aria-label={tMenu("restore")}
                      title={tMenu("restore")}
                      onClick={() => void restore(row.id)}
                      className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                    >
                      <ArchiveRestore className="size-4 stroke-[1.5]" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      aria-label={tMenu("deleteForever")}
                      title={tMenu("deleteForever")}
                      onClick={() => void removeForever(row.id)}
                      className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/40 hover:text-destructive"
                    >
                      <Trash className="size-4 stroke-[1.5]" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
