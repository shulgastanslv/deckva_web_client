"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  createMediaAsset,
  createMediaFolder,
  deleteMediaAsset,
  deleteMediaFolder,
  listMediaAssets,
  listMediaFolders,
  moveMediaAsset,
  renameMediaFolder,
  setMediaAssetPublic,
  type MediaAssetListItem,
  type MediaFolderListItem,
} from "@/actions/assets";
import { GlobeIcon as Globe } from "@/components/icons/globe";
import { LockIcon as Lock } from "@/components/icons/lock";
import { FolderIcon as Folder } from "@/components/icons/folder";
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
  gammaMobileControls,
  gammaMobileTitle,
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
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import { StudioAssetThumb } from "@/components/studio/ui/studio-asset-thumb";
import { StudioGridSkeleton } from "@/components/studio/ui/studio-page-skeleton";
import { Button } from "@/components/ui/button";
import { controlH, controlSize } from "@/components/ui/control";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MEDIA_ASSET_MAX_BYTES } from "@/lib/assets/media-asset-schema";
import { assetLocalId, studioAssetsPath, UrlParam } from "@/lib/keys";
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
  folderId: string | null;
  isPublic: boolean;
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
    folderId: row.folderId,
    isPublic: row.isPublic,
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
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const inputRef = useRef<HTMLInputElement>(null);
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [folders, setFolders] = useState<MediaFolderListItem[]>([]);
  const folderParam = searchParams.get(UrlParam.folder);
  const [folderId, setFolderIdState] = useState<string | null>(folderParam);
  const [loadError, setLoadError] = useState(false);

  const setFolderId = (id: string | null) => {
    setFolderIdState(id);
    router.replace(studioAssetsPath(id));
  };
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [folderDraft, setFolderDraft] = useState("");
  const [folderBusy, setFolderBusy] = useState(false);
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
    setFolderIdState(folderParam);
  }, [folderParam]);

  useEffect(() => {
    if (!signedIn) {
      setAssets([]);
      setFolders([]);
      setFolderIdState(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void (async () => {
      const [assetsResult, foldersResult] = await Promise.all([
        listMediaAssets({ take: 100 }),
        listMediaFolders(),
      ]);
      if (cancelled) return;
      if (assetsResult.success === false) {
        toast.error(assetsResult.error || t("loadFailed"));
        setLoadError(true);
        setLoading(false);
        return;
      }
      setLoadError(false);
      setAssets(assetsResult.assets.map(fromListItem));
      if (foldersResult.success) {
        setFolders(foldersResult.folders);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [signedIn, t]);

  const visible = useMemo(() => {
    let rows = assets;
    if (folderId) {
      rows = rows.filter((row) => row.folderId === folderId);
    }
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
  }, [assets, favorites, folderId, nav, query, sort, sortAsc]);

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
      const localId = assetLocalId(
        file.name,
        file.lastModified,
      );
      const previewUrl = URL.createObjectURL(file);
      setAssets((prev) => [
        {
          id: localId,
          name: file.name,
          url: previewUrl,
          mimeType: file.type || "image/png",
          size: file.size,
          folderId,
          isPublic: false,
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
            folderId,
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

  const submitCreateFolder = async () => {
    const name = folderDraft.trim();
    if (!name || folderBusy) return;
    setFolderBusy(true);
    const result = await createMediaFolder({ name, parentId: folderId });
    setFolderBusy(false);
    if (result.success === false) {
      toast.error(result.error || t("uploadFailed"));
      return;
    }
    setFolders((prev) => [result.folder, ...prev]);
    setFolderId(result.folder.id);
    setFolderDraft("");
    setCreatingFolder(false);
    toast.message(t("folderCreated"));
  };

  const renameFolder = async (id: string) => {
    const current = folders.find((folder) => folder.id === id);
    if (!current) return;
    const next = window.prompt(t("renameFolder"), current.name)?.trim();
    if (!next || next === current.name) return;
    const result = await renameMediaFolder({ id, name: next });
    if (result.success === false) {
      toast.error(result.error);
      return;
    }
    setFolders((prev) =>
      prev.map((folder) => (folder.id === id ? result.folder : folder)),
    );
  };

  const removeFolder = async (id: string) => {
    const result = await deleteMediaFolder({ id });
    if (result.success === false) {
      toast.error(result.error);
      return;
    }
    setFolders((prev) => prev.filter((folder) => folder.id !== id));
    setAssets((prev) =>
      prev.map((asset) =>
        asset.folderId === id ? { ...asset, folderId: null } : asset,
      ),
    );
    if (folderId === id) {
      const current = folders.find((folder) => folder.id === id);
      setFolderId(current?.parentId ?? null);
    }
    toast.message(t("folderDeleted"));
  };

  const moveAsset = async (id: string, nextFolderId: string | null) => {
    const result = await moveMediaAsset({ id, folderId: nextFolderId });
    if (result.success === false) {
      toast.error(result.error);
      return;
    }
    setAssets((prev) =>
      prev.map((asset) =>
        asset.id === id ? fromListItem(result.asset) : asset,
      ),
    );
    const foldersResult = await listMediaFolders();
    if (foldersResult.success) setFolders(foldersResult.folders);
  };

  const folderById = useMemo(
    () => new Map(folders.map((folder) => [folder.id, folder])),
    [folders],
  );
  const currentFolder = folderId ? (folderById.get(folderId) ?? null) : null;
  const folderTrail = useMemo(() => {
    const trail: MediaFolderListItem[] = [];
    let current = currentFolder;
    const seen = new Set<string>();
    while (current && !seen.has(current.id)) {
      seen.add(current.id);
      trail.unshift(current);
      current = current.parentId
        ? (folderById.get(current.parentId) ?? null)
        : null;
    }
    return trail;
  }, [currentFolder, folderById]);
  const childFolders = useMemo(
    () => folders.filter((folder) => (folder.parentId ?? null) === folderId),
    [folders, folderId],
  );

  useEffect(() => {
    if (!folderId || loading) return;
    if (folders.length > 0 && !folderById.has(folderId)) {
      setFolderId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folderById, folderId, folders.length, loading]);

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
          aria-label={tc("more")}
          disabled={asset.status === "uploading"}
          className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-background/90 text-muted-foreground opacity-0 shadow-none transition-opacity hover:text-foreground group-hover:opacity-100 data-[state=open]:opacity-100 disabled:opacity-40"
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
          onSelect={() => toggleFavorite(asset.id)}
        >
          <Star className="size-5 stroke-[1.5]" />
          {favorites.has(asset.id) ? t("unfavorite") : t("favorite")}
        </DropdownMenuItem>
        {asset.persisted ? (
          <DropdownMenuItem
            className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
            onSelect={() => {
              void setMediaAssetPublic({
                id: asset.id,
                isPublic: !asset.isPublic,
              }).then((result) => {
                if (result.success === false) {
                  toast.error(result.error);
                  return;
                }
                setAssets((prev) =>
                  prev.map((row) =>
                    row.id === asset.id ? fromListItem(result.asset) : row,
                  ),
                );
                toast.message(
                  result.asset.isPublic ? t("madePublic") : t("madePrivate"),
                );
              });
            }}
          >
            {asset.isPublic ? (
              <Lock className="size-5 stroke-[1.5]" />
            ) : (
              <Globe className="size-5 stroke-[1.5]" />
            )}
            {asset.isPublic ? t("makePrivate") : t("makePublic")}
          </DropdownMenuItem>
        ) : null}
        {asset.persisted ? (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal">
              <Folder className="size-5 stroke-[1.5]" />
              {t("moveToFolder")}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="min-w-44 rounded-md p-1.5">
              <DropdownMenuItem
                className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                onSelect={() => void moveAsset(asset.id, null)}
              >
                {t("noFolder")}
              </DropdownMenuItem>
              {folders.map((folder) => (
                <DropdownMenuItem
                  key={folder.id}
                  className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                  onSelect={() => void moveAsset(asset.id, folder.id)}
                >
                  {folder.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        ) : null}
        <DropdownMenuSeparator />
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
      mobileNavLabel={t("libraryTitle")}
      mobileBar={
        <div>
          <h1 className={gammaMobileTitle}>{t("libraryTitle")}</h1>
          <div className={gammaMobileControls}>
            <Select
              value={nav}
              onValueChange={(value) => setNav(value as MediaNav)}
            >
              <SelectTrigger className="min-w-0 flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                {navItems.map(({ id, label }) => (
                  <SelectItem key={id} value={id}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={folderId ?? "__all__"}
              onValueChange={(value) =>
                setFolderId(value === "__all__" ? null : value)
              }
            >
              <SelectTrigger className="w-[9.5rem] shrink-0">
                <SelectValue placeholder={t("folders")} />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                <SelectItem value="__all__">{t("allFolders")}</SelectItem>
                {folders.map((folder) => (
                  <SelectItem key={folder.id} value={folder.id}>
                    {folder.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      }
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
                onClick={() => setFolderId(null)}
              >
                {t("allFolders")}
              </button>
              <button
                type="button"
                aria-label={t("createFolder")}
                disabled={!signedIn}
                className={cn(
                  controlSize,
                  "inline-flex items-center justify-center rounded-md text-muted-foreground hover:bg-muted/40 hover:text-foreground disabled:opacity-40",
                )}
                onClick={() => {
                  setCreatingFolder(true);
                  setFolderDraft("");
                }}
              >
                <Plus className="size-4 stroke-[1.5]" />
              </button>
            </div>
          </div>

          {creatingFolder ? (
            <form
              className="mt-2 space-y-2 px-1"
              onSubmit={(e) => {
                e.preventDefault();
                void submitCreateFolder();
              }}
            >
              <Input
                value={folderDraft}
                onChange={(e) => setFolderDraft(e.target.value)}
                placeholder={t("folderNamePlaceholder")}
                autoFocus
                disabled={folderBusy}
              />
              <div className="flex gap-2">
                <Button
                  type="submit"
                  size="sm"
                  disabled={folderBusy || !folderDraft.trim()}
                >
                  {t("createFolder")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={folderBusy}
                  onClick={() => {
                    setCreatingFolder(false);
                    setFolderDraft("");
                  }}
                >
                  {tc("cancel")}
                </Button>
              </div>
            </form>
          ) : null}

          {folders.length === 0 && !creatingFolder ? (
            <div className="mt-2 flex flex-col items-center gap-2 rounded-md bg-muted/30 px-3 py-5 text-center">
              <Folder className="size-6 stroke-[1.5] text-muted-foreground" />
              <p className="text-[12px] text-muted-foreground">
                {t("foldersEmpty")}
              </p>
              <Button
                type="button"
                variant="secondary"
                disabled={!signedIn}
                onClick={() => {
                  setCreatingFolder(true);
                  setFolderDraft("");
                }}
              >
                {t("createFolder")}
              </Button>
            </div>
          ) : (
            <ul className="mt-2 space-y-0.5">
              {folders.map((folder) => (
                <li key={folder.id} className="group flex items-center gap-0.5">
                  <button
                    type="button"
                    className={cn(
                      gammaSideNavItem(folderId === folder.id),
                      "min-w-0 flex-1",
                    )}
                    onClick={() => setFolderId(folder.id)}
                  >
                    <Folder className="size-5 shrink-0 stroke-[1.5]" />
                    <span className="min-w-0 flex-1 truncate text-left">
                      {folder.name}
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {folder.assetCount}
                    </span>
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label={t("renameFolder")}
                        className={cn(
                          controlSize,
                          "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 hover:bg-muted/40 hover:text-foreground group-hover:opacity-100 data-[state=open]:opacity-100",
                        )}
                      >
                        <MoreHorizontal className="size-4 stroke-[1.5]" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="min-w-40 rounded-md p-1.5"
                    >
                      <DropdownMenuItem
                        className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
                        onSelect={() => void renameFolder(folder.id)}
                      >
                        {t("renameFolder")}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal text-destructive focus:bg-muted/50 focus:text-destructive"
                        onSelect={() => void removeFolder(folder.id)}
                      >
                        {t("deleteFolder")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              ))}
            </ul>
          )}
        </>
      }
    >
      <div className={gammaMainPad}>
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
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {folderId ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setFolderId(currentFolder?.parentId ?? null)}
                >
                  {t("exitFolder")}
                </Button>
              ) : null}
              <nav aria-label={t("folderPath")} className="flex min-w-0 flex-wrap items-center gap-1 text-[13px]">
                <button
                  type="button"
                  className="rounded-md px-1.5 py-1 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                  onClick={() => setFolderId(null)}
                >
                  {t("libraryTitle")}
                </button>
                {folderTrail.map((folder) => (
                  <span key={folder.id} className="flex items-center gap-1">
                    <span className="text-muted-foreground">/</span>
                    <button
                      type="button"
                      className={cn(
                        "rounded-md px-1.5 py-1 hover:bg-muted/40",
                        folder.id === folderId
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                      onClick={() => setFolderId(folder.id)}
                    >
                      {folder.name}
                    </button>
                  </span>
                ))}
              </nav>
            </div>

            {currentFolder ? (
              <div className="flex items-center gap-2">
                <Folder className="size-5 stroke-[1.5] text-muted-foreground" />
                <h2 className="truncate text-[18px] font-semibold tracking-tight text-foreground">
                  {currentFolder.name}
                </h2>
              </div>
            ) : null}

            {childFolders.length > 0 ? (
              <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {childFolders.map((folder) => (
                  <li key={folder.id}>
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-md bg-muted/30 px-3 py-3 text-left hover:bg-muted/50"
                      onClick={() => setFolderId(folder.id)}
                    >
                      <Folder className="size-5 shrink-0 stroke-[1.5] text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate text-[13px] text-foreground">
                        {folder.name}
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {folder.assetCount}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {loading ? (
              <StudioGridSkeleton />
            ) : loadError ? (
              <StudioEmptyState
                illustration="assets"
                title={t("loadFailed")}
                description={tc("somethingWentWrong")}
                action={
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setLoading(true);
                      setLoadError(false);
                      void Promise.all([
                        listMediaAssets({ take: 100 }),
                        listMediaFolders(),
                      ]).then(([assetsResult, foldersResult]) => {
                        if (assetsResult.success === false) {
                          toast.error(assetsResult.error || t("loadFailed"));
                          setLoadError(true);
                          setLoading(false);
                          return;
                        }
                        setAssets(assetsResult.assets.map(fromListItem));
                        if (foldersResult.success) setFolders(foldersResult.folders);
                        setLoading(false);
                      });
                    }}
                  >
                    {tc("tryAgain")}
                  </Button>
                }
              />
            ) : visible.length === 0 && childFolders.length === 0 ? (
              <StudioEmptyState
                illustration="assets"
                title={
                  nav === "favorites" || nav === "graphics"
                    ? t("sectionEmpty")
                    : query.trim()
                      ? tb("nothingMatches")
                      : folderId
                        ? t("folderEmpty")
                        : t("emptyTable")
                }
                action={
                  folderId ? (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setFolderId(currentFolder?.parentId ?? null)}
                    >
                      {t("exitFolder")}
                    </Button>
                  ) : nav === "all" || nav === "mine" ? (
                    <Button
                      type="button"
                      variant="secondary"
                      className="gap-1.5"
                      onClick={() => inputRef.current?.click()}
                    >
                      <Upload className="size-5 stroke-[1.5]" />
                      {t("upload")}
                    </Button>
                  ) : undefined
                }
              />
            ) : visible.length === 0 ? null : view === "grid" ? (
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
                          <StudioAssetThumb
                            src={asset.url}
                            alt={asset.name}
                            mimeType={asset.mimeType}
                            name={asset.name}
                            imgClassName="aspect-[4/5]"
                          />
                          <button
                            type="button"
                            aria-label={
                              favorites.has(asset.id)
                                ? t("unfavorite")
                                : t("favorite")
                            }
                            aria-pressed={favorites.has(asset.id)}
                            onClick={() => toggleFavorite(asset.id)}
                            className={cn(
                              "absolute left-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-background/90 transition-opacity hover:text-foreground",
                              favorites.has(asset.id)
                                ? "text-foreground opacity-100"
                                : "text-muted-foreground opacity-0 group-hover:opacity-100",
                            )}
                          >
                            <Star
                              className="size-3.5 stroke-[1.5]"
                              active={favorites.has(asset.id)}
                            />
                          </button>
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
                    <StudioAssetThumb
                      src={asset.url}
                      alt={asset.name}
                      mimeType={asset.mimeType}
                      name={asset.name}
                      className="size-14 shrink-0 rounded-md"
                      imgClassName="size-14"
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
                      className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-opacity hover:bg-muted/50 hover:text-foreground group-hover:opacity-100"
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
