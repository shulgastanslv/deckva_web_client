"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { type CanvasListItem } from "@/actions/canvas";
import { HomeIcon as Home } from "@/components/icons/home";
import { ImagesIcon as Images } from "@/components/icons/images";
import { MessagesIcon as Messages } from "@/components/icons/messages";
import { CableIcon as Cable } from "@/components/icons/cable";
import { PlugIcon as Plug } from "@/components/icons/plug";
import { SwatchBookIcon as SwatchBook } from "@/components/icons/swatch-book";
import { TrashIcon as Trash } from "@/components/icons/trash";
import {
  studioCanvasesQueryKey,
  useInvalidateCanvasesOnEvent,
  useUserCanvases,
} from "@/lib/studio/queries";
import { localizedCanvasTitle } from "@/lib/studio/canvas-title";
import { UrlParam } from "@/lib/keys";
import { cn } from "@/lib/utils";

import { RecentCanvasRow } from "@/components/studio/sidebar/studio-recent-canvas-row";
import { RecentsSectionHeader } from "@/components/studio/sidebar/studio-recent-canvases-header";
import {
  FILTER_LIMIT,
  RECENT_LIMIT,
  sortCanvases,
  type ListScope,
  type ShowMode,
  type SortMode,
} from "@/components/studio/sidebar/studio-recent-canvases-chrome";

export function StudioRecentCanvases() {
  const t = useTranslations("studio");
  const tn = useTranslations("studio.nav");
  const tc = useTranslations("common");
  const { status } = useSession();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [filter] = useState("");
  const [scope, setScope] = useState<ListScope>("recents");
  const [sortMode, setSortMode] = useState<SortMode>("updated");
  const [showMode, setShowMode] = useState<ShowMode>("recents");
  const activeId =
    searchParams.get(UrlParam.canvas) ?? searchParams.get(UrlParam.project) ?? "";
  const homeActive = pathname === "/studio" || pathname === "/studio/";
  const brandKitActive =
    pathname === "/studio/brand-kit" ||
    pathname.startsWith("/studio/brand-kit/");
  const chatsActive =
    pathname === "/studio/chats" || pathname.startsWith("/studio/chats/");
  const assetsActive =
    pathname === "/studio/assets" || pathname.startsWith("/studio/assets/");
  const connectionsActive =
    pathname === "/studio/connections" ||
    pathname.startsWith("/studio/connections/");
  const mcpActive =
    pathname === "/studio/mcp" || pathname.startsWith("/studio/mcp/");
  const trashActive =
    pathname === "/studio/trash" || pathname.startsWith("/studio/trash/");
  const signedIn = status === "authenticated";
  const listLimit = filter.trim() ? FILTER_LIMIT : RECENT_LIMIT;
  const canvasesQuery = useUserCanvases(signedIn, listLimit);
  useInvalidateCanvasesOnEvent();

  const untitled = tc("untitledCarousel");

  const onScopeChange = (next: ListScope) => {
    setScope(next);
    if (next === "pinned") setShowMode("pinned");
    else if (next === "recents") setShowMode("recents");
    else setShowMode("all");
  };

  const onShowChange = (next: ShowMode) => {
    setShowMode(next);
    if (next === "pinned") setScope("pinned");
    else if (next === "recents") setScope("recents");
    else setScope("all");
  };

  const { pinned, recent } = useMemo(() => {
    const rows = canvasesQuery.data ?? [];
    const q = filter.trim().toLowerCase();
    const match = (c: CanvasListItem) => {
      if (!q) return true;
      const title = localizedCanvasTitle(c.title, untitled).toLowerCase();
      return title.includes(q);
    };
    const pinnedRows = sortCanvases(
      rows.filter((c) => c.pinned && match(c)),
      sortMode,
    );
    const recentRows = sortCanvases(
      rows.filter((c) => !c.pinned && match(c)),
      sortMode,
    );
    return { pinned: pinnedRows, recent: recentRows };
  }, [canvasesQuery.data, filter, sortMode, untitled]);

  const showPinned =
    (scope === "all" || scope === "pinned") &&
    (showMode === "all" || showMode === "pinned");
  const showRecents =
    (scope === "all" || scope === "recents") &&
    (showMode === "all" || showMode === "recents");

  const patchCache = (
    updater: (
      rows: NonNullable<typeof canvasesQuery.data>,
    ) => NonNullable<typeof canvasesQuery.data>,
  ) => {
    queryClient.setQueriesData<NonNullable<typeof canvasesQuery.data>>(
      { queryKey: studioCanvasesQueryKey },
      (prev) => (prev ? updater(prev) : prev),
    );
  };

  const rowProps = {
    onRenamed: (id: string, next: string) =>
      patchCache((rows) =>
        rows.map((row) => (row.id === id ? { ...row, title: next } : row)),
      ),
    onPinned: (id: string, next: boolean) =>
      patchCache((rows) =>
        rows.map((row) => (row.id === id ? { ...row, pinned: next } : row)),
      ),
    onDeleted: (id: string) =>
      patchCache((rows) => rows.filter((row) => row.id !== id)),
  };

  const renderRows = (rows: CanvasListItem[]) =>
    rows.map((canvas) => {
      const title = localizedCanvasTitle(canvas.title, untitled);
      return (
        <RecentCanvasRow
          key={canvas.id}
          id={canvas.id}
          title={title}
          pinned={canvas.pinned}
          active={activeId === canvas.id}
          {...rowProps}
        />
      );
    });

  const navLinkClass = (active: boolean) =>
    cn(
      "flex min-h-11 items-center gap-2.5 rounded-md px-3 text-[14px] font-normal transition-colors md:h-10 md:min-h-0",
      active
        ? "bg-muted/60 text-foreground"
        : "text-muted-foreground hover:bg-background/70 hover:text-foreground dark:hover:bg-muted/50",
    );

  return (
    <div className="mt-1 px-2.5 pt-1">
      <nav className="mb-3 flex flex-col gap-0.5 px-0.5">
        <Link href="/studio" className={navLinkClass(homeActive)}>
          <Home className="size-5 shrink-0 stroke-[1.5]" />
          <span className="truncate">{tn("home")}</span>
        </Link>
        <Link href="/studio/chats" className={navLinkClass(chatsActive)}>
          <Messages className="size-5 shrink-0 stroke-[1.5]" />
          <span className="truncate">{tn("chats")}</span>
        </Link>
        <Link href="/studio/brand-kit" className={navLinkClass(brandKitActive)}>
          <SwatchBook className="size-5 shrink-0 stroke-[1.5]" />
          <span className="truncate">{tn("brandKit")}</span>
        </Link>
        <Link href="/studio/assets" className={navLinkClass(assetsActive)}>
          <Images className="size-5 shrink-0 stroke-[1.5]" />
          <span className="truncate">{tn("assets")}</span>
        </Link>
        <Link
          href="/studio/connections"
          className={navLinkClass(connectionsActive)}
        >
          <Plug className="size-5 shrink-0 stroke-[1.5]" />
          <span className="truncate">{tn("connectors")}</span>
        </Link>
        <Link href="/studio/mcp" className={navLinkClass(mcpActive)}>
          <Cable className="size-5 shrink-0 stroke-[1.5]" />
          <span className="truncate">{tn("mcp")}</span>
        </Link>
        <Link href="/studio/trash" className={navLinkClass(trashActive)}>
          <Trash className="size-5 shrink-0 stroke-[1.5]" />
          <span className="truncate">{tn("trash")}</span>
        </Link>
      </nav>

      <RecentsSectionHeader
        scope={scope}
        sortMode={sortMode}
        showMode={showMode}
        onScopeChange={onScopeChange}
        onSortChange={setSortMode}
        onShowChange={onShowChange}
      />

      {!signedIn ? (
        <p className="px-2.5 text-[12px] leading-relaxed text-muted-foreground">
          {t("recentCanvasesSignIn")}
        </p>
      ) : canvasesQuery.data?.length === 0 ? (
        <p className="px-2.5 py-1 text-[12px] leading-relaxed text-muted-foreground">
          {canvasesQuery.isLoading ? tc("loading") : t("recentCanvasesEmpty")}
        </p>
      ) : (showPinned ? pinned.length : 0) + (showRecents ? recent.length : 0) ===
        0 ? (
        <p className="px-2.5 py-1 text-[12px] leading-relaxed text-muted-foreground">
          {t("recentCanvasesNoMatch")}
        </p>
      ) : (
        <div className="flex flex-col">
          {showPinned && pinned.length > 0 ? (
            <div className="flex flex-col gap-0.5">
              {scope === "all" && showMode === "all" ? (
                <div className="mb-1 px-2.5">
                  <p className="text-[13px] font-normal text-muted-foreground">
                    {t("pinnedCanvases")}
                  </p>
                </div>
              ) : null}
              {renderRows(pinned)}
            </div>
          ) : null}

          {showRecents && recent.length > 0 ? (
            <div
              className={cn(
                "flex flex-col gap-0.5",
                showPinned && pinned.length > 0 && "mt-5",
              )}
            >
              {scope === "all" && showMode === "all" ? (
                <div className="mb-1 px-2.5">
                  <p className="text-[13px] font-normal text-muted-foreground">
                    {t("recentCanvases")}
                  </p>
                </div>
              ) : null}
              {renderRows(recent)}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
