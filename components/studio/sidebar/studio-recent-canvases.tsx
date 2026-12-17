"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  getCanvasPreview,
  renameCanvas,
  setCanvasPinned,
  trashCanvas,
  type CanvasListItem,
} from "@/actions/canvas";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { CopyIcon as Copy } from "@/components/icons/copy";
import { HomeIcon as Home } from "@/components/icons/home";
import { ImagesIcon as Images } from "@/components/icons/images";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { PinIcon as Pin } from "@/components/icons/pin";
import { PinOffIcon as PinOff } from "@/components/icons/pin-off";
import { PlugIcon as Plug } from "@/components/icons/plug";
import { SearchIcon as Search } from "@/components/icons/search";
import { ShareIcon as Share } from "@/components/icons/share";
import { SwatchBookIcon as SwatchBook } from "@/components/icons/swatch-book";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { XIcon as X } from "@/components/icons/x";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  studioCanvasesQueryKey,
  useInvalidateCanvasesOnEvent,
  useUserCanvases,
} from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

const RECENT_LIMIT = 8;
const FILTER_LIMIT = 80;
const PREVIEW_SLOTS = 4;
const menuIcon = "size-5 stroke-[1.5]";
const menuShell =
  "min-w-48 rounded-md border-0 bg-popover p-1.5 shadow-sm dark:border-0";
const menuItem =
  "cursor-pointer gap-2 rounded-md px-2.5 py-2 text-[13px] font-normal focus:bg-muted/50";

function canvasEditorPath(id: string) {
  return `/studio/editor?canvas=${encodeURIComponent(id)}`;
}

function canvasEditorUrl(id: string) {
  if (typeof window === "undefined") return canvasEditorPath(id);
  return `${window.location.origin}${canvasEditorPath(id)}`;
}

async function copyCanvasLink(id: string) {
  await navigator.clipboard.writeText(canvasEditorUrl(id));
}

function RecentCanvasPreview({ canvasId }: { canvasId: string }) {
  const previewQuery = useQuery({
    queryKey: ["studio", "canvas-preview", canvasId],
    queryFn: async () => {
      const result = await getCanvasPreview({ id: canvasId });
      if (!result.success) throw new Error("Get canvas preview failed");
      return result.previewUrls;
    },
    staleTime: 60_000,
  });

  const urls = previewQuery.data ?? [];
  const slots = Array.from({ length: PREVIEW_SLOTS }, (_, i) => urls[i] ?? null);

  return (
    <div className="grid w-[148px] grid-cols-2 gap-1">
      {slots.map((url, i) => (
        <div
          key={`${canvasId}-slot-${i}`}
          className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-muted/50"
        >
          {url ? (
            // Dynamic data/CDN urls from canvas JSON (same as layers panel).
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
      ))}
    </div>
  );
}

function RecentCanvasRow({
  id,
  title,
  pinned,
  active,
  onRenamed,
  onPinned,
  onDeleted,
}: {
  id: string;
  title: string;
  pinned: boolean;
  active: boolean;
  onRenamed: (id: string, title: string) => void;
  onPinned: (id: string, pinned: boolean) => void;
  onDeleted: (id: string) => void;
}) {
  const tMenu = useTranslations("studio.canvasMenu");
  const tBrowse = useTranslations("studio.browse");
  const router = useRouter();
  const [hoverOpen, setHoverOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(title);
  const [busy, setBusy] = useState(false);

  const commitRename = async () => {
    const next = draft.trim() || title;
    setRenaming(false);
    if (next === title) {
      setDraft(title);
      return;
    }
    setBusy(true);
    try {
      const result = await renameCanvas({ id, title: next });
      if (result.success === false) {
        toast.error(result.error);
        setDraft(title);
        return;
      }
      onRenamed(id, result.title);
      window.dispatchEvent(new CustomEvent("core:canvases-changed"));
    } finally {
      setBusy(false);
    }
  };

  const togglePin = async () => {
    setBusy(true);
    try {
      const result = await setCanvasPinned({ id, pinned: !pinned });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      onPinned(id, result.pinned);
      window.dispatchEvent(new CustomEvent("core:canvases-changed"));
    } finally {
      setBusy(false);
    }
  };

  const copyLink = async () => {
    try {
      await copyCanvasLink(id);
      toast.success(tMenu("linkCopied"));
    } catch {
      toast.error(tMenu("copyLink"));
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      const result = await trashCanvas(id);
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      onDeleted(id);
      window.dispatchEvent(new CustomEvent("core:canvases-changed"));
      if (active) router.push("/studio");
    } finally {
      setBusy(false);
    }
  };

  if (renaming) {
    return (
      <div className="flex h-10 items-center rounded-md px-1">
        <input
          autoFocus
          value={draft}
          disabled={busy}
          aria-label={tMenu("rename")}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => void commitRename()}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              (e.target as HTMLInputElement).blur();
            }
            if (e.key === "Escape") {
              setDraft(title);
              setRenaming(false);
            }
          }}
          className="h-9 w-full min-w-0 rounded-md bg-muted/40 px-3 text-[14px] font-normal text-foreground outline-none"
        />
      </div>
    );
  }

  return (
    <HoverCard
      open={hoverOpen && !menuOpen}
      onOpenChange={setHoverOpen}
      openDelay={280}
      closeDelay={80}
    >
      <div
        className={cn(
          "group flex h-10 items-center gap-0.5 rounded-md pr-1 transition-colors",
          active
            ? "bg-muted/60 text-foreground"
            : "text-muted-foreground hover:bg-background/70 hover:text-foreground dark:hover:bg-muted/50",
        )}
      >
        <HoverCardTrigger asChild>
          <Link
            href={canvasEditorPath(id)}
            className="flex min-w-0 flex-1 items-center gap-2 truncate px-3 text-[14px] font-normal"
          >
            {pinned ? (
              <Pin className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
            ) : null}
            <span className="min-w-0 truncate">{title}</span>
          </Link>
        </HoverCardTrigger>

        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              disabled={busy}
              aria-label={tMenu("more")}
              className={cn(
                "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none transition-opacity hover:bg-muted/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/20",
                menuOpen
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100",
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="size-5 stroke-[1.5]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="right"
            sideOffset={8}
            className={menuShell}
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            <DropdownMenuItem
              className={menuItem}
              disabled={busy}
              onSelect={() => void togglePin()}
            >
              {pinned ? (
                <PinOff className={menuIcon} />
              ) : (
                <Pin className={menuIcon} />
              )}
              {pinned ? tMenu("unpin") : tMenu("pin")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className={menuItem}
              disabled={busy}
              onSelect={() => {
                setDraft(title);
                setRenaming(true);
              }}
            >
              <Pencil className={menuIcon} />
              {tMenu("rename")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className={menuItem}
              disabled={busy}
              onSelect={() => void copyLink()}
            >
              <Share className={menuIcon} />
              {tMenu("share")}
            </DropdownMenuItem>
            <DropdownMenuItem
              className={menuItem}
              disabled={busy}
              onSelect={() => void copyLink()}
            >
              <Copy className={menuIcon} />
              {tMenu("copyLink")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className={cn(menuItem, "text-destructive focus:text-destructive")}
              disabled={busy}
              onSelect={() => void remove()}
            >
              <Trash className={menuIcon} />
              {tBrowse("moveToTrash")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <HoverCardContent
        side="right"
        align="start"
        sideOffset={10}
        className="w-auto rounded-xl border-0 bg-popover p-1.5 shadow-sm ring-0 dark:border-0"
      >
        {hoverOpen && !menuOpen ? <RecentCanvasPreview canvasId={id} /> : null}
      </HoverCardContent>
    </HoverCard>
  );
}

function sortByTitle(a: CanvasListItem, b: CanvasListItem, untitled: string) {
  return (a.title.trim() || untitled).localeCompare(
    b.title.trim() || untitled,
    undefined,
    { sensitivity: "base" },
  );
}

export function StudioRecentCanvases() {
  const t = useTranslations("studio");
  const tn = useTranslations("studio.nav");
  const tc = useTranslations("common");
  const tCreate = useTranslations("studio.create");
  const { status } = useSession();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("");
  const activeId =
    searchParams.get("canvas") ?? searchParams.get("project") ?? "";
  const homeActive = pathname === "/studio" || pathname === "/studio/";
  const stylesActive =
    pathname === "/studio/styles" || pathname.startsWith("/studio/styles/");
  const brandKitActive =
    pathname === "/studio/brand-kit" ||
    pathname.startsWith("/studio/brand-kit/");
  const assetsActive =
    pathname === "/studio/assets" || pathname.startsWith("/studio/assets/");
  const connectionsActive =
    pathname === "/studio/connections" ||
    pathname.startsWith("/studio/connections/");
  const trashActive =
    pathname === "/studio/trash" || pathname.startsWith("/studio/trash/");
  const signedIn = status === "authenticated";
  const listLimit = filter.trim() ? FILTER_LIMIT : RECENT_LIMIT;
  const canvasesQuery = useUserCanvases(signedIn, listLimit);
  useInvalidateCanvasesOnEvent();

  const untitled = tc("untitledCarousel");

  const { pinned, recent } = useMemo(() => {
    const rows = canvasesQuery.data ?? [];
    const q = filter.trim().toLowerCase();
    const match = (c: CanvasListItem) => {
      if (!q) return true;
      const title = (c.title.trim() || untitled).toLowerCase();
      return title.includes(q);
    };
    const pinnedRows = rows
      .filter((c) => c.pinned && match(c))
      .sort((a, b) => sortByTitle(a, b, untitled));
    const recentRows = rows
      .filter((c) => !c.pinned && match(c))
      .sort((a, b) => sortByTitle(a, b, untitled));
    return { pinned: pinnedRows, recent: recentRows };
  }, [canvasesQuery.data, filter, untitled]);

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
      const title = canvas.title.trim() || untitled;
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
      "flex h-10 items-center gap-2.5 rounded-md px-3 text-[14px] font-normal transition-colors",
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
        <Link href="/studio/styles" className={navLinkClass(stylesActive)}>
          <BookOpen className="size-5 shrink-0 stroke-[1.5]" />
          <span className="truncate">{tn("styles")}</span>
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
        <Link href="/studio/trash" className={navLinkClass(trashActive)}>
          <Trash className="size-5 shrink-0 stroke-[1.5]" />
          <span className="truncate">{tn("trash")}</span>
        </Link>
      </nav>

      {signedIn ? (
        <div className="mb-2 px-0.5">
          <label className="flex h-9 items-center gap-2 rounded-md bg-muted/40 px-2.5">
            <Search className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={tCreate("searchChats")}
              className="min-w-0 flex-1 bg-transparent text-[13px] font-normal text-foreground outline-none placeholder:text-muted-foreground"
              aria-label={tCreate("searchChats")}
            />
            {filter ? (
              <button
                type="button"
                className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                aria-label={tc("clear")}
                onClick={() => setFilter("")}
              >
                <X className="size-3.5 stroke-[1.5]" />
              </button>
            ) : null}
          </label>
        </div>
      ) : null}

      {!signedIn ? (
        <>
          <div className="mb-2 px-2.5">
            <p className="text-[12px] font-medium text-muted-foreground">
              {t("recentCanvases")}
            </p>
          </div>
          <p className="px-2.5 text-[12px] leading-relaxed text-muted-foreground">
            {t("recentCanvasesSignIn")}
          </p>
        </>
      ) : canvasesQuery.data?.length === 0 ? (
        <>
          <div className="mb-2 px-2.5">
            <p className="text-[12px] font-medium text-muted-foreground">
              {t("recentCanvases")}
            </p>
          </div>
          <p className="px-2.5 py-1 text-[12px] leading-relaxed text-muted-foreground">
            {canvasesQuery.isLoading ? tc("loading") : t("recentCanvasesEmpty")}
          </p>
        </>
      ) : pinned.length === 0 && recent.length === 0 ? (
        <>
          <div className="mb-2 px-2.5">
            <p className="text-[12px] font-medium text-muted-foreground">
              {t("recentCanvases")}
            </p>
          </div>
          <p className="px-2.5 py-1 text-[12px] leading-relaxed text-muted-foreground">
            {t("recentCanvasesNoMatch")}
          </p>
        </>
      ) : (
        <div className="flex flex-col">
          {pinned.length > 0 ? (
            <div className="flex flex-col gap-0.5">
              {!filter.trim() ? (
                <div className="mb-1.5 px-2.5">
                  <p className="text-[12px] font-medium text-muted-foreground">
                    {t("pinnedCanvases")}
                  </p>
                </div>
              ) : null}
              {renderRows(pinned)}
            </div>
          ) : null}

          {recent.length > 0 ? (
            <div
              className={cn(
                "flex flex-col gap-0.5",
                pinned.length > 0 && "mt-5",
              )}
            >
              {!filter.trim() ? (
                <div className="mb-1.5 px-2.5">
                  <p className="text-[12px] font-medium text-muted-foreground">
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
