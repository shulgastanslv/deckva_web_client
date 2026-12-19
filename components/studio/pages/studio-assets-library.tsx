"use client";

import type { Dispatch, RefObject, SetStateAction } from "react";
import { useLocale, useTranslations } from "next-intl";

import type { MediaFolderListItem } from "@/actions/assets";
import { FolderIcon as Folder } from "@/components/icons/folder";
import { SearchIcon as Search } from "@/components/icons/search";
import { StarIcon as Star } from "@/components/icons/star";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { UploadIcon as Upload } from "@/components/icons/upload";
import { StudioAssetThumb } from "@/components/studio/ui/studio-asset-thumb";
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import { StudioGridSkeleton } from "@/components/studio/ui/studio-page-skeleton";
import {
  StudioListToolbar,
  type StudioSortKey,
  type StudioViewMode,
} from "@/components/studio/ui/studio-list-toolbar";
import { Button } from "@/components/ui/button";
import { controlH } from "@/components/ui/control";
import { cn } from "@/lib/utils";

import { StudioAssetsMenu } from "@/components/studio/pages/studio-assets-menu";
import {
  ACCEPT,
  monthKey,
  type AssetRow,
  type MediaNav,
} from "@/components/studio/pages/studio-assets-model";

export function StudioAssetsLibrary({
  signedIn,
  inputRef,
  addFiles,
  query,
  setQuery,
  sort,
  setSort,
  sortAsc,
  setSortAsc,
  view,
  setView,
  folderId,
  setFolderId,
  currentFolder,
  folderTrail,
  childFolders,
  loading,
  loadError,
  setLoading,
  setLoadError,
  refetch,
  visible,
  grouped,
  nav,
  favorites,
  toggleFavorite,
  folders,
  moveAsset,
  removeAsset,
  setAssets,
}: {
  signedIn: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  addFiles: (files: FileList | File[]) => void;
  query: string;
  setQuery: (value: string) => void;
  sort: StudioSortKey;
  setSort: (value: StudioSortKey) => void;
  sortAsc: boolean;
  setSortAsc: (value: boolean) => void;
  view: StudioViewMode;
  setView: (value: StudioViewMode) => void;
  folderId: string | null;
  setFolderId: (id: string | null) => void;
  currentFolder: MediaFolderListItem | null;
  folderTrail: MediaFolderListItem[];
  childFolders: MediaFolderListItem[];
  loading: boolean;
  loadError: boolean;
  setLoading: Dispatch<SetStateAction<boolean>>;
  setLoadError: Dispatch<SetStateAction<boolean>>;
  refetch: () => Promise<void>;
  visible: AssetRow[];
  grouped: [string, AssetRow[]][];
  nav: MediaNav;
  favorites: Set<string>;
  toggleFavorite: (id: string) => void;
  folders: MediaFolderListItem[];
  moveAsset: (id: string, nextFolderId: string | null) => Promise<void>;
  removeAsset: (id: string) => Promise<void>;
  setAssets: Dispatch<SetStateAction<AssetRow[]>>;
}) {
  const t = useTranslations("studio.assets");
  const tb = useTranslations("studio.browse");
  const tc = useTranslations("common");
  const locale = useLocale();

  return (
    <>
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
                    void refetch();
                  }}
                >
                  {tc("tryAgain")}
                </Button>
              }
            />
          ) : visible.length === 0 && childFolders.length === 0 ? (
            <StudioEmptyState
              illustration={
                nav !== "favorites" && nav !== "graphics" && query.trim()
                  ? "search"
                  : "assets"
              }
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
                        <StudioAssetsMenu
                          asset={asset}
                          folders={folders}
                          favorites={favorites}
                          toggleFavorite={toggleFavorite}
                          moveAsset={moveAsset}
                          removeAsset={removeAsset}
                          setAssets={setAssets}
                        />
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
    </>
  );
}
