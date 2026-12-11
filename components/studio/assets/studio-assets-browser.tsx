"use client";

import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  createMediaAsset,
  deleteMediaAsset,
  type MediaAssetDTO,
  type SystemAssetDTO,
  type SystemFolderDTO,
} from "@/actions/assets";
import {
  importGoogleDriveFileAction,
  listGoogleDriveFilesAction,
  type GoogleDriveImageFile,
} from "@/actions/connectors";
import { UploadOrDrop } from "@/components/canvas/sidebar/upload-or-drop";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { DownloadIcon as Download } from "@/components/icons/download";
import { FolderIcon as Folder } from "@/components/icons/folder";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { SearchIcon as Search } from "@/components/icons/search";
import { TrashIcon as Trash2 } from "@/components/icons/trash";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fileToDataUrl } from "@/lib/image/file-to-data-url";
import { reportError } from "@/lib/report-error";
import {
  invalidateStudioMediaAssets,
  useGoogleDriveFiles,
  useMediaAssets,
  useSystemAssets,
} from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

export type StudioAssetSource = "uploaded" | "system" | "google";

function driveThumbUrl(fileId: string) {
  return `/api/connectors/google-drive/files/${encodeURIComponent(fileId)}?thumb=1`;
}

function AssetThumb({
  src,
  alt,
  unoptimized,
}: {
  src: string;
  alt: string;
  unoptimized?: boolean;
}) {
  if (unoptimized || src.startsWith("data:")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- data URLs / authenticated Drive thumbs
      <img src={src} alt={alt} className="size-full object-contain" draggable={false} />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 160px"
      className="object-contain p-2"
      unoptimized={src.startsWith("/api/")}
    />
  );
}

function AssetCard({
  name,
  src,
  busy,
  unoptimized,
  onDelete,
  onImport,
}: {
  name: string;
  src: string;
  busy?: boolean;
  unoptimized?: boolean;
  onDelete?: () => void;
  onImport?: () => void;
}) {
  const t = useTranslations("studio.assets");

  return (
    <div className="group relative min-w-0">
      <div
        className={cn(
          "relative flex aspect-square min-w-0 w-full items-center justify-center overflow-hidden rounded-md bg-muted/40",
          "dark:bg-muted/25",
        )}
      >
        {busy ? (
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        ) : (
          <AssetThumb src={src} alt={name} unoptimized={unoptimized} />
        )}
      </div>
      <p className="mt-1.5 truncate px-0.5 text-[12px] text-muted-foreground">
        {name}
      </p>
      {(onDelete || onImport) && !busy ? (
        <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
          {onImport ? (
            <button
              type="button"
              title={t("importToLibrary")}
              onClick={onImport}
              className="inline-flex size-8 items-center justify-center rounded-md bg-background/90 text-foreground shadow-sm dark:bg-background/80"
            >
              <Download className="size-3.5 stroke-[1.5]" />
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              title={t("delete")}
              onClick={onDelete}
              className="inline-flex size-8 items-center justify-center rounded-md bg-background/90 text-destructive shadow-sm dark:bg-background/80"
            >
              <Trash2 className="size-3.5 stroke-[1.5]" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function FolderCard({ name, onOpen }: { name: string; onOpen: () => void }) {
  return (
    <button
      type="button"
      title={name}
      onClick={onOpen}
      className={cn(
        "flex aspect-square min-w-0 w-full flex-col items-center justify-center gap-2 rounded-md bg-muted/40 p-3 transition-colors",
        "hover:bg-muted/60 dark:bg-muted/25 dark:hover:bg-muted/40",
      )}
    >
      <Folder className="size-5 stroke-[1.5] text-muted-foreground" />
      <span className="line-clamp-2 w-full text-center text-[12px] leading-tight text-foreground">
        {name}
      </span>
    </button>
  );
}

const gridClass =
  "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6";

export function StudioAssetsBrowser({ source }: { source: StudioAssetSource }) {
  const t = useTranslations("studio.assets");
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search.trim());
  const [systemPath, setSystemPath] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [extraDriveFiles, setExtraDriveFiles] = useState<GoogleDriveImageFile[]>(
    [],
  );
  const [driveNextPage, setDriveNextPage] = useState<string | null>(null);
  const [driveLoadingMore, setDriveLoadingMore] = useState(false);

  const mediaQuery = useMediaAssets(
    { query: deferredSearch },
    source === "uploaded",
  );
  const systemQuery = useSystemAssets(deferredSearch, source === "system");
  const driveQuery = useGoogleDriveFiles(deferredSearch, source === "google");

  useEffect(() => {
    setExtraDriveFiles([]);
    setDriveNextPage(driveQuery.data?.nextPageToken ?? null);
  }, [deferredSearch, driveQuery.data?.files, driveQuery.data?.nextPageToken]);

  const searchPlaceholder =
    source === "google"
      ? t("searchGoogle")
      : source === "system"
        ? t("searchSystem")
        : t("searchUploaded");

  const addFiles = async (files: FileList | File[]) => {
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;
        const dataUrl = await fileToDataUrl(file, {
          maxEdge: 1800,
          quality: 0.9,
        });
        const result = await createMediaAsset({
          name: file.name.replace(/\.[^.]+$/, "") || "Asset",
          dataUrl,
        });
        if (result.success === false) {
          toast.error(result.error);
          reportError(new Error(result.error), result.error);
          break;
        }
      }
      await invalidateStudioMediaAssets(client);
    } catch (err) {
      toast.error(t("uploadFailed"));
      reportError(err, t("uploadFailed"));
    } finally {
      setUploading(false);
    }
  };

  const removeAsset = async (asset: MediaAssetDTO) => {
    setBusyId(asset.id);
    try {
      const result = await deleteMediaAsset(asset.id);
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      await invalidateStudioMediaAssets(client);
    } catch (err) {
      toast.error(t("deleteFailed"));
      reportError(err, t("deleteFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const importDriveFile = async (file: GoogleDriveImageFile) => {
    setBusyId(file.id);
    try {
      const res = await fetch(
        `/api/connectors/google-drive/files/${encodeURIComponent(file.id)}`,
      );
      if (!res.ok) throw new Error(t("importFailed"));
      const blob = await res.blob();
      const localName = file.name.replace(/\.[^.]+$/, "") || file.name;
      const localFile = new File([blob], file.name || "drive-image", {
        type: blob.type || file.mimeType || "image/png",
      });
      const dataUrl = await fileToDataUrl(localFile, {
        maxEdge: 1800,
        quality: 0.9,
      });
      const imported = await importGoogleDriveFileAction({
        fileId: file.id,
        dataUrl,
        name: localName,
      });
      if (imported.success === false) {
        toast.error(imported.error);
        return;
      }
      toast.success(t("imported"));
      await invalidateStudioMediaAssets(client);
    } catch (err) {
      toast.error(t("importFailed"));
      reportError(err, t("importFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const loadMoreDrive = async () => {
    if (!driveNextPage || driveLoadingMore) return;
    setDriveLoadingMore(true);
    try {
      const result = await listGoogleDriveFilesAction({
        query: deferredSearch || undefined,
        pageToken: driveNextPage,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      setExtraDriveFiles((prev) => [...prev, ...result.files]);
      setDriveNextPage(result.nextPageToken);
    } catch (err) {
      toast.error(t("loadFailed"));
      reportError(err, t("loadFailed"));
    } finally {
      setDriveLoadingMore(false);
    }
  };

  const connectDrive = () => {
    window.location.href = "/api/connectors/google-drive/connect";
  };

  const systemSearchActive = deferredSearch.length > 0;
  const systemFolders: SystemFolderDTO[] = systemQuery.data?.folders ?? [];
  const systemAssets: SystemAssetDTO[] = systemQuery.data?.assets ?? [];
  const systemChildFolders = systemSearchActive
    ? []
    : systemFolders.filter((folder) => folder.parent === systemPath);
  const systemFiles = systemSearchActive
    ? systemAssets
    : systemAssets.filter((asset) => asset.folder === systemPath);
  const systemBreadcrumbs = systemPath
    ? systemPath.split("/").filter(Boolean)
    : [];
  const systemParentPath =
    systemBreadcrumbs.length <= 1
      ? ""
      : systemBreadcrumbs.slice(0, -1).join("/");
  const systemHasContent =
    systemChildFolders.length > 0 || systemFiles.length > 0;

  const driveConnected = driveQuery.data?.connected ?? false;
  const driveFiles = [
    ...(driveQuery.data?.files ?? []),
    ...extraDriveFiles,
  ];

  const loading =
    (source === "uploaded" && mediaQuery.isLoading) ||
    (source === "system" && systemQuery.isLoading) ||
    (source === "google" && driveQuery.isLoading);

  const errorMessage =
    (source === "uploaded" && mediaQuery.error instanceof Error
      ? mediaQuery.error.message
      : null) ||
    (source === "system" && systemQuery.error instanceof Error
      ? systemQuery.error.message
      : null) ||
    (source === "google" && driveQuery.error instanceof Error
      ? driveQuery.error.message
      : null);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={searchPlaceholder}
          className="pl-9"
        />
      </div>

      {source === "uploaded" ? (
        <UploadOrDrop
          multiple
          busy={uploading}
          hint={t("uploadHint")}
          onFiles={(files) => void addFiles(files)}
          minHeightClass="min-h-24"
        />
      ) : null}

      {errorMessage ? (
        <p className="text-[13px] text-destructive">{errorMessage}</p>
      ) : null}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      ) : source === "uploaded" ? (
        (mediaQuery.data?.assets.length ?? 0) === 0 ? (
          <p className="py-12 text-center text-[13px] text-muted-foreground">
            {t("uploadedEmpty")}
          </p>
        ) : (
          <div className={gridClass}>
            {mediaQuery.data?.assets.map((asset) => (
              <AssetCard
                key={asset.id}
                name={asset.name}
                src={asset.dataUrl}
                busy={busyId === asset.id}
                onDelete={() => void removeAsset(asset)}
              />
            ))}
          </div>
        )
      ) : source === "system" ? (
        <div className="flex flex-col gap-4">
          {!systemSearchActive && systemPath ? (
            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                title={t("systemUp")}
                onClick={() => setSystemPath(systemParentPath)}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-muted/40 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                <ChevronLeft className="size-3.5" />
              </button>
              <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-hidden text-[12px] text-muted-foreground">
                <button
                  type="button"
                  onClick={() => setSystemPath("")}
                  className="truncate rounded-md px-1.5 py-1 hover:bg-muted/40 hover:text-foreground"
                >
                  {t("tabs.system")}
                </button>
                {systemBreadcrumbs.map((segment, index) => {
                  const pathTo = systemBreadcrumbs.slice(0, index + 1).join("/");
                  const isLast = index === systemBreadcrumbs.length - 1;
                  return (
                    <span key={pathTo} className="flex min-w-0 items-center gap-0.5">
                      <ChevronRight className="size-3 shrink-0 opacity-50" />
                      {isLast ? (
                        <span className="truncate px-1.5 py-1 text-foreground">
                          {segment}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSystemPath(pathTo)}
                          className="truncate rounded-md px-1.5 py-1 hover:bg-muted/40 hover:text-foreground"
                        >
                          {segment}
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          ) : null}

          {!systemHasContent ? (
            <p className="py-12 text-center text-[13px] text-muted-foreground">
              {systemSearchActive
                ? t("systemSearchEmpty")
                : systemPath
                  ? t("systemFolderEmpty")
                  : t("systemEmpty")}
            </p>
          ) : (
            <div className={gridClass}>
              {systemChildFolders.map((folder) => (
                <FolderCard
                  key={folder.id}
                  name={folder.name}
                  onOpen={() => setSystemPath(folder.id)}
                />
              ))}
              {systemFiles.map((item) => (
                <AssetCard
                  key={item.id}
                  name={
                    systemSearchActive && item.folder
                      ? `${item.folder}/${item.name}`
                      : item.name
                  }
                  src={item.url}
                />
              ))}
            </div>
          )}
        </div>
      ) : !driveConnected ? (
        <div className="flex min-h-[16rem] flex-col items-center justify-center gap-4 px-4 text-center">
          <p className="max-w-sm text-[13px] text-muted-foreground">
            {t("driveDisconnected")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button type="button" onClick={connectDrive}>
              {t("connectGoogle")}
            </Button>
            <Button type="button" variant="ghost" asChild>
              <Link href="/studio/connectors">{t("openConnectors")}</Link>
            </Button>
          </div>
        </div>
      ) : driveFiles.length === 0 ? (
        <p className="py-12 text-center text-[13px] text-muted-foreground">
          {t("driveEmpty")}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className={gridClass}>
            {driveFiles.map((file) => (
              <AssetCard
                key={file.id}
                name={file.name}
                src={driveThumbUrl(file.id)}
                unoptimized
                busy={busyId === file.id}
                onImport={() => void importDriveFile(file)}
              />
            ))}
          </div>
          {driveNextPage ? (
            <Button
              type="button"
              variant="secondary"
              disabled={driveLoadingMore}
              className="self-center"
              onClick={() => void loadMoreDrive()}
            >
              {driveLoadingMore ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : null}
              {t("driveLoadMore")}
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}
