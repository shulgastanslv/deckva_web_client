"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  createMediaAsset,
  deleteMediaAsset,
  listMediaAssets,
  type MediaAssetListItem,
} from "@/actions/assets";
import { FolderIcon as Folder } from "@/components/icons/folder";
import { ImageIcon as ImageIcon } from "@/components/icons/image";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { SearchIcon as Search } from "@/components/icons/search";
import { ShapesIcon as Shapes } from "@/components/icons/shapes";
import { StarIcon as Star } from "@/components/icons/star";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { UploadIcon as Upload } from "@/components/icons/upload";
import { UserIcon as User } from "@/components/icons/user";
import {
  GammaPageShell,
  gammaMainPad,
  gammaSectionLabel,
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
import { MEDIA_ASSET_MAX_BYTES } from "@/lib/assets/media-asset-schema";
import { messages } from "@/lib/messages";
import {
  listFavoriteAssetIds,
  toggleFavoriteAsset,
} from "@/lib/studio/asset-favorites";
import { fileToDataUrl } from "@/lib/studio/pending-assets";
import { cn } from "@/lib/utils";

type RowStatus = "uploading" | "ready";

type AssetRow = {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  size: number | null;
  status: RowStatus;
  persisted: boolean;
  createdAt: number;
};

type MediaNav = "mine" | "all" | "graphics" | "favorites";

const ACCEPT = "image/png,image/jpeg,image/jpg,image/webp,image/gif,image/svg+xml";

function fromListItem(row: MediaAssetListItem): AssetRow {
  return {
    id: row.id,
    name: row.name,
    url: row.dataUrl,
    mimeType: row.mimeType,
    size: row.bytes,
    status: "ready",
    persisted: true,
    createdAt: Date.parse(row.createdAt) || Date.now(),
  };
}

function isGraphic(row: AssetRow) {
  return (
    row.mimeType.includes("svg") || row.name.toLowerCase().endsWith(".svg")
  );
}

function monthKey(ts: number, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
  }).format(new Date(ts));
}

export function StudioAssetsPage() {
  const t = useTranslations("studio.assets");
  const tb = useTranslations("studio.browse");
  const tc = useTranslations("common");
  const locale = useLocale();
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const inputRef = useRef<HTMLInputElement>(null);
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [nav, setNav] = useState<MediaNav>("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<StudioViewMode>("grid");
  const [sort, setSort] = useState<StudioSortKey>("lastEdited");
  const [sortAsc, setSortAsc] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    setFavorites(listFavoriteAssetIds());
  }, []);

  useEffect(() => {
    if (!signedIn) {
      setAssets([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void (async () => {
      const result = await listMediaAssets({ take: 100 });
      if (cancelled) return;
      if (result.success === false) {
        toast.error(result.error || t("loadFailed"));
        setLoading(false);
        return;
      }
      setAssets(result.assets.map(fromListItem));
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [signedIn, t]);

  const visible = useMemo(() => {
    let rows = assets;
    if (nav === "graphics") rows = rows.filter(isGraphic);
    if (nav === "favorites") {
      rows = rows.filter((row) => favorites.has(row.id));
    }
    const q = query.trim().toLowerCase();
    if (q) {
      rows = rows.filter((row) => row.name.toLowerCase().includes(q));
    }
    const sorted = [...rows].sort((a, b) => {
      let cmp = 0;
      if (sort === "alphabetical") {
        cmp = a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      } else {
        cmp = a.createdAt - b.createdAt;
      }
      return sortAsc ? cmp : -cmp;
    });
    return sorted;
  }, [assets, favorites, nav, query, sort, sortAsc]);

  const grouped = useMemo(() => {
    const map = new Map<string, AssetRow[]>();
    for (const row of visible) {
      const key = monthKey(row.createdAt, locale);
      const list = map.get(key) ?? [];
      list.push(row);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [visible, locale]);

  const addFiles = (files: FileList | File[]) => {
    if (!signedIn) return;
    const batch = Array.from(files).filter(
      (file) =>
        (file.type.startsWith("image/") || file.type === "image/svg+xml") &&
        file.size <= MEDIA_ASSET_MAX_BYTES,
    );
    if (batch.length === 0) {
      toast.error(t("uploadFailed"));
      return;
    }

    for (const file of batch) {
      const localId = `local-${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`;
      const previewUrl = URL.createObjectURL(file);
      setAssets((prev) => [
        {
          id: localId,
          name: file.name,
          url: previewUrl,
          mimeType: file.type || "image/png",
          size: file.size,
          status: "uploading",
          persisted: false,
          createdAt: Date.now(),
        },
        ...prev,
      ]);

      void (async () => {
        try {
          const dataUrl = await fileToDataUrl(file);
          const result = await createMediaAsset({
            name: file.name,
            dataUrl,
            mimeType: file.type || undefined,
            bytes: file.size,
          });
          if (result.success === false) {
            URL.revokeObjectURL(previewUrl);
            setAssets((prev) => prev.filter((row) => row.id !== localId));
            toast.error(result.error || t("uploadFailed"));
            return;
          }
          URL.revokeObjectURL(previewUrl);
          setAssets((prev) =>
            prev.map((row) =>
              row.id === localId ? fromListItem(result.asset) : row,
            ),
          );
        } catch {
          URL.revokeObjectURL(previewUrl);
          setAssets((prev) => prev.filter((row) => row.id !== localId));
          toast.error(messages.errors.generic);
        }
      })();
    }
  };

  const removeAsset = async (id: string) => {
    const row = assets.find((asset) => asset.id === id);
    if (!row) return;
    if (!row.persisted) {
      URL.revokeObjectURL(row.url);
      setAssets((prev) => prev.filter((asset) => asset.id !== id));
      return;
    }
    const result = await deleteMediaAsset({ id });
    if (result.success === false) {
      toast.error(result.error || t("deleteFailed"));
      return;
    }
    setAssets((prev) => prev.filter((asset) => asset.id !== id));
  };

  const toggleFavorite = (id: string) => {
    const on = toggleFavoriteAsset(id);
    setFavorites(listFavoriteAssetIds());
    toast.message(on ? t("favorite") : t("unfavorite"));
  };

  const navItems: { id: MediaNav; label: string; icon: typeof User }[] = [
    { id: "mine", label: t("nav.mine"), icon: User },
    { id: "all", label: t("nav.all"), icon: Layers },
    { id: "graphics", label: t("nav.graphics"), icon: Shapes },
    { id: "favorites", label: t("nav.favorites"), icon: Star },
  ];

  const assetMenu = (asset: AssetRow) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("delete")}
          disabled={asset.status === "uploading"}
          className={cn(
            controlSize,
            "absolute right-2 top-2 inline-flex items-center justify-center rounded-md bg-background/90 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100 data-[state=open]:opacity-100 disabled:opacity-40",
          )}
        >
          <MoreHorizontal className="size-5 stroke-[1.5]" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-40 rounded-2xl border-0 bg-popover p-1.5 shadow-sm dark:border dark:border-border/50"
      >
        <DropdownMenuItem
          className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
          onSelect={() => toggleFavorite(asset.id)}
        >
          <Star className="size-5 stroke-[1.5]" />
          {favorites.has(asset.id) ? t("unfavorite") : t("favorite")}
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal text-destructive focus:bg-muted/50 focus:text-destructive"
          onSelect={() => void removeAsset(asset.id)}
        >
          <Trash className="size-5 stroke-[1.5]" />
          {t("delete")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <GammaPageShell
      sidebar={
        <>
          <h1 className={gammaSideTitle}>{t("libraryTitle")}</h1>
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

          <div className="mt-6 flex items-center justify-between gap-2 px-2">
            <p className={gammaSectionLabel}>{t("folders")}</p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                className="rounded-md px-1.5 py-1 text-[12px] text-muted-foreground hover:bg-muted/40 hover:text-foreground"
              >
                {t("seeAll")}
              </button>
              <button
                type="button"
                aria-label={t("createFolder")}
                className={cn(
                  controlSize,
                  "inline-flex items-center justify-center rounded-md text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                )}
                onClick={() => toast.message(t("foldersSoon"))}
              >
                <Plus className="size-4 stroke-[1.5]" />
              </button>
            </div>
          </div>

          <div className="mt-2 flex flex-col items-center gap-2 rounded-md bg-muted/30 px-3 py-5 text-center">
            <Folder className="size-6 stroke-[1.5] text-muted-foreground" />
            <p className="text-[12px] text-muted-foreground">
              {t("foldersEmpty")}
            </p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => toast.message(t("foldersSoon"))}
            >
              {t("createFolder")}
            </Button>
          </div>
        </>
      }
    >
      <div className={gammaMainPad}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <ImageIcon className="size-5 stroke-[1.5] text-muted-foreground" />
              <h2 className="text-[22px] font-semibold tracking-tight text-foreground">
                {t("mediaTitle")}
              </h2>
            </div>
            <p className="text-[13px] text-muted-foreground">{t("mediaHint")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              disabled={!signedIn}
              className="gap-1.5"
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="size-5 stroke-[1.5]" />
              {t("upload")}
            </Button>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </div>
        </div>

        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : (
          <>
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
                  placeholder={t("searchUploaded")}
                  aria-label={t("searchUploaded")}
                  className="min-w-0 flex-1 bg-transparent text-[13px] font-normal outline-none placeholder:text-muted-foreground"
                />
              </label>
              <StudioListToolbar
                sort={sort}
                sortOptions={[
                  { id: "lastEdited", label: tb("sortLastEdited") },
                  { id: "alphabetical", label: tb("sortAlphabetical") },
                ]}
                onSortChange={setSort}
                sortAsc={sortAsc}
                onSortAscChange={setSortAsc}
                view={view}
                onViewChange={setView}
                gridLabel={tb("grid")}
                listLabel={tb("list")}
                sortDirectionLabel={tb("sortDirection")}
              />
            </div>

            {loading ? (
              <p className="text-[14px] text-muted-foreground">{tc("loading")}</p>
            ) : visible.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 py-20 text-center">
                <p className="text-[15px] text-foreground">
                  {nav === "favorites" || nav === "graphics"
                    ? t("sectionEmpty")
                    : query.trim()
                      ? tb("nothingMatches")
                      : t("emptyTable")}
                </p>
                {nav === "all" || nav === "mine" ? (
                  <Button
                    type="button"
                    variant="secondary"
                    className="gap-1.5"
                    onClick={() => inputRef.current?.click()}
                  >
                    <Upload className="size-5 stroke-[1.5]" />
                    {t("upload")}
                  </Button>
                ) : null}
              </div>
            ) : view === "grid" ? (
              <div className="space-y-6">
                {grouped.map(([label, rows]) => (
                  <section key={label} className="space-y-3">
                    <h3 className="text-[13px] font-normal text-muted-foreground">
                      {label}
                    </h3>
                    <ul className="columns-2 gap-2.5 sm:columns-3 lg:columns-4 xl:columns-5">
                      {rows.map((asset) => (
                        <li
                          key={asset.id}
                          className="group relative mb-2.5 break-inside-avoid overflow-hidden rounded-md bg-muted/30"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={asset.url}
                            alt={asset.name}
                            className="block w-full object-cover"
                          />
                          <span className="absolute bottom-2 right-2 inline-flex size-7 items-center justify-center rounded-md bg-black/55 text-white">
                            <ImageIcon className="size-3.5 stroke-[1.5]" />
                          </span>
                          {favorites.has(asset.id) ? (
                            <span className="absolute left-2 top-2 inline-flex size-7 items-center justify-center rounded-md bg-background/90 text-foreground">
                              <Star className="size-3.5 stroke-[1.5]" active />
                            </span>
                          ) : null}
                          {assetMenu(asset)}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            ) : (
              <ul className="divide-y divide-border/40">
                {visible.map((asset) => (
                  <li
                    key={asset.id}
                    className="group flex items-center gap-3 rounded-md px-1 py-2.5 hover:bg-muted/40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.url}
                      alt=""
                      className="size-12 shrink-0 rounded-md object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] text-foreground">
                        {asset.name}
                      </p>
                      <p className="truncate text-[12px] text-muted-foreground">
                        {monthKey(asset.createdAt, locale)}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={
                        favorites.has(asset.id)
                          ? t("unfavorite")
                          : t("favorite")
                      }
                      onClick={() => toggleFavorite(asset.id)}
                      className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-muted/50 hover:text-foreground group-hover:opacity-100"
                    >
                      <Star
                        className="size-4 stroke-[1.5]"
                        active={favorites.has(asset.id)}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={t("delete")}
                      disabled={asset.status === "uploading"}
                      onClick={() => void removeAsset(asset.id)}
                      className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-muted/50 hover:text-destructive group-hover:opacity-100 disabled:opacity-40"
                    >
                      <Trash className="size-4 stroke-[1.5]" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </GammaPageShell>
  );
}
