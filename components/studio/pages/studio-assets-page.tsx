"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import {
  parseAsBoolean,
  parseAsString,
  parseAsStringEnum,
  useQueryState,
} from "nuqs";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  createMediaAsset,
  createMediaFolder,
  deleteMediaAsset,
  deleteMediaFolder,
  moveMediaAsset,
  renameMediaFolder,
  type MediaAssetListItem,
  type MediaFolderListItem,
} from "@/actions/assets";
import {
  useInvalidateStudioQueries,
  useMediaAssetsQuery,
  useMediaFoldersQuery,
} from "@/lib/studio/query-hooks";
import { useAssetsStore } from "@/store/assets";
import {
  GammaPageShell,
  gammaMainPad,
} from "@/components/studio/ui/gamma-page-shell";
import type {
  StudioSortKey,
  StudioViewMode,
} from "@/components/studio/ui/studio-list-toolbar";
import { MEDIA_ASSET_MAX_BYTES } from "@/lib/assets/media-asset-schema";
import { assetLocalId, queryKeys, studioAssetsPath, UrlParam } from "@/lib/keys";
import { messages } from "@/lib/messages";
import { fileToDataUrl } from "@/lib/studio/pending-assets";

import {
  StudioAssetsLibrary,
} from "@/components/studio/pages/studio-assets-library";
import {
  StudioAssetsMobileBar,
  StudioAssetsSidebar,
} from "@/components/studio/pages/studio-assets-sidebar";
import {
  fromListItem,
  isGraphic,
  monthKey,
  type AssetRow,
  type MediaNav,
} from "@/components/studio/pages/studio-assets-model";

export function StudioAssetsPage() {
  const t = useTranslations("studio.assets");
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
  const [nav, setNav] = useQueryState(
    UrlParam.nav,
    parseAsStringEnum<MediaNav>(["mine", "all", "graphics", "favorites"]).withDefault(
      "all",
    ),
  );
  const [query, setQuery] = useQueryState(
    UrlParam.q,
    parseAsString.withDefault(""),
  );
  const [view, setView] = useQueryState(
    UrlParam.view,
    parseAsStringEnum<StudioViewMode>(["grid", "list"]).withDefault("grid"),
  );
  const [sort, setSort] = useQueryState(
    UrlParam.sort,
    parseAsStringEnum<StudioSortKey>([
      "lastEdited",
      "lastOpened",
      "lastCreated",
      "alphabetical",
    ]).withDefault("lastEdited"),
  );
  const [sortAsc, setSortAsc] = useQueryState(
    "sortAsc",
    parseAsBoolean.withDefault(false),
  );
  const favorites = useAssetsStore((s) => s.favoriteIds);
  const hydrateFavorites = useAssetsStore((s) => s.hydrateFavorites);
  const toggleFavoriteId = useAssetsStore((s) => s.toggleFavorite);
  const assetsQuery = useMediaAssetsQuery(signedIn, 100);
  const foldersQuery = useMediaFoldersQuery(signedIn);
  const queryClient = useQueryClient();
  const invalidate = useInvalidateStudioQueries();

  const patchAssetsCache = (
    updater: (rows: MediaAssetListItem[]) => MediaAssetListItem[],
  ) => {
    queryClient.setQueriesData<MediaAssetListItem[]>(
      { queryKey: queryKeys.assets.all },
      (prev) => (prev ? updater(prev) : prev),
    );
  };

  const patchFoldersCache = (
    updater: (rows: MediaFolderListItem[]) => MediaFolderListItem[],
  ) => {
    queryClient.setQueryData<MediaFolderListItem[]>(
      queryKeys.assets.folders(),
      (prev) => (prev ? updater(prev) : prev),
    );
  };

  useEffect(() => {
    hydrateFavorites();
  }, [hydrateFavorites]);

  useEffect(() => {
    setFolderIdState(folderParam);
  }, [folderParam]);

  useEffect(() => {
    if (!signedIn) {
      setAssets([]);
      setFolders([]);
      setFolderIdState(null);
      setLoadError(false);
      setLoading(false);
      return;
    }
    setLoading(assetsQuery.isLoading || foldersQuery.isLoading);
    if (assetsQuery.isError) {
      toast.error(assetsQuery.error.message || t("loadFailed"));
      setLoadError(true);
      return;
    }
    if (assetsQuery.data) {
      setLoadError(false);
      const persisted = assetsQuery.data.map(fromListItem);
      setAssets((prev) => {
        const uploading = prev.filter((row) => !row.persisted);
        return [...uploading, ...persisted];
      });
    }
    if (foldersQuery.data) setFolders(foldersQuery.data);
  }, [
    assetsQuery.data,
    assetsQuery.error,
    assetsQuery.isError,
    assetsQuery.isLoading,
    foldersQuery.data,
    foldersQuery.isLoading,
    signedIn,
    t,
  ]);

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
          patchAssetsCache((prev) => [
            result.asset,
            ...prev.filter((row) => row.id !== result.asset.id),
          ]);
          void invalidate.publicFeed();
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
    patchAssetsCache((prev) => prev.filter((asset) => asset.id !== id));
    void invalidate.publicFeed();
  };

  const toggleFavorite = (id: string) => {
    const wasOn = favorites.has(id);
    toggleFavoriteId(id);
    toast.message(wasOn ? t("unfavorite") : t("favorite"));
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
    patchFoldersCache((prev) => [result.folder, ...prev]);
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
    patchFoldersCache((prev) =>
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
    patchFoldersCache((prev) => prev.filter((folder) => folder.id !== id));
    setAssets((prev) =>
      prev.map((asset) =>
        asset.folderId === id ? { ...asset, folderId: null } : asset,
      ),
    );
    patchAssetsCache((prev) =>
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
    void invalidate.folders();
    void invalidate.assets();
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

  return (
    <GammaPageShell
      mobileNavLabel={t("libraryTitle")}
      mobileBar={
        <StudioAssetsMobileBar
          nav={nav}
          setNav={(value) => void setNav(value)}
          folderId={folderId}
          setFolderId={setFolderId}
          folders={folders}
        />
      }
      sidebar={
        <StudioAssetsSidebar
          nav={nav}
          setNav={(value) => void setNav(value)}
          signedIn={signedIn}
          folders={folders}
          folderId={folderId}
          setFolderId={setFolderId}
          creatingFolder={creatingFolder}
          setCreatingFolder={setCreatingFolder}
          folderDraft={folderDraft}
          setFolderDraft={setFolderDraft}
          folderBusy={folderBusy}
          submitCreateFolder={submitCreateFolder}
          renameFolder={renameFolder}
          removeFolder={removeFolder}
        />
      }
    >
      <div className={gammaMainPad}>
        <StudioAssetsLibrary
          signedIn={signedIn}
          inputRef={inputRef}
          addFiles={addFiles}
          query={query}
          setQuery={(value) => void setQuery(value)}
          sort={sort}
          setSort={(next) => void setSort(next)}
          sortAsc={sortAsc}
          setSortAsc={(next) => void setSortAsc(next)}
          view={view}
          setView={(next) => void setView(next)}
          folderId={folderId}
          setFolderId={setFolderId}
          currentFolder={currentFolder}
          folderTrail={folderTrail}
          childFolders={childFolders}
          loading={loading}
          loadError={loadError}
          setLoading={setLoading}
          setLoadError={setLoadError}
          refetch={async () => {
            const [assetsResult] = await Promise.all([
              assetsQuery.refetch(),
              foldersQuery.refetch(),
            ]);
            if (assetsResult.error) {
              toast.error(assetsResult.error.message || t("loadFailed"));
              setLoadError(true);
              setLoading(false);
            }
          }}
          visible={visible}
          grouped={grouped}
          nav={nav}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          folders={folders}
          moveAsset={moveAsset}
          removeAsset={removeAsset}
          setAssets={setAssets}
        />
      </div>
    </GammaPageShell>
  );
}
