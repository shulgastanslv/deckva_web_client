"use client";

import { useTranslations } from "next-intl";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from "react";
import { EyeIcon as Eye } from "@/components/icons/eye";
import { ImagesIcon as Images } from "@/components/icons/images";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { PencilIcon as Pencil } from "@/components/icons/pencil";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { SearchIcon as Search } from "@/components/icons/search";
import { TrashIcon as Trash2 } from "@/components/icons/trash";
import { XIcon as X } from "@/components/icons/x";

import {
  createMediaAsset,
  deleteMediaAsset,
  importLegacyAssets,
  listMediaAssets,
  listSystemAssets,
  updateMediaAsset,
  type MediaAssetDTO,
  type SystemAssetDTO,
  type SystemFolderDTO,
} from "@/actions/assets";
import {
  importGoogleDriveFileAction,
  listConnectors,
  listGoogleDriveFilesAction,
  type GoogleDriveImageFile,
} from "@/actions/connectors";
import { FilterMenu } from "@/components/canvas/sidebar/filter-menu";
import { GallerySection } from "@/components/canvas/sidebar/gallery-card";
import { UploadOrDrop } from "@/components/canvas/sidebar/upload-or-drop";
import {
  sidebarActionBtn,
  sidebarFieldInput,
  sidebarPanel,
  sidebarSegmented,
  sidebarSegmentedItem,
  sidebarSegmentedItemIdle,
} from "@/components/canvas/sidebar/sidebar-ui";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { FolderIcon as Folder } from "@/components/icons/folder";
import { PackageIcon as Package } from "@/components/icons/package";
import { BrandIcon } from "@/components/studio/brand-icon";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCanvasManager } from "@/context/canvas-manager";
import {
  ASSETS_STORAGE_KEY,
  readUserAssets,
} from "@/lib/canvas/user-assets";
import { beginImageDrag, endImageDrag } from "@/lib/canvas/image-drag";
import { fileToDataUrl } from "@/lib/image/file-to-data-url";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import {
  BRAND_KIT_CHANGED,
  loadBrandKit,
  type BrandKitLogo,
} from "@/lib/studio/brand-kit";
import { cn } from "@/lib/utils";

const LEGACY_IMPORT_KEY = "deckva.user-assets.imported";
type AssetSource = "system" | "library" | "google-drive";

function driveThumbUrl(fileId: string) {
  return `/api/connectors/google-drive/files/${encodeURIComponent(fileId)}?thumb=1`;
}

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function parseTagInput(value: string): string[] {
  return value
    .split(/[,#\n]+/)
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
}

export function SidebarAssets() {
  const t = useTranslations("editor.assets");
  const manager = useCanvasManager();
  const [assets, setAssets] = useState<MediaAssetDTO[]>([]);
  const [systemAssets, setSystemAssets] = useState<SystemAssetDTO[]>([]);
  const [systemFolders, setSystemFolders] = useState<SystemFolderDTO[]>([]);
  const [systemPath, setSystemPath] = useState("");
  const [allTags, setAllTags] = useState<string[]>([]);
  const [logos, setLogos] = useState<BrandKitLogo[]>([]);
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [source, setSource] = useState<AssetSource>("system");
  const [driveConnected, setDriveConnected] = useState(false);
  const [driveFiles, setDriveFiles] = useState<GoogleDriveImageFile[]>([]);
  const [driveNextPage, setDriveNextPage] = useState<string | null>(null);
  const [driveLoading, setDriveLoading] = useState(false);
  const [systemLoading, setSystemLoading] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<MediaAssetDTO | null>(null);
  const [editing, setEditing] = useState<MediaAssetDTO | null>(null);
  const [editName, setEditName] = useState("");
  const [editTags, setEditTags] = useState("");
  const [pending, startTransition] = useTransition();
  const skipFilterFetch = useRef(true);

  const refresh = useEffectEvent(async (opts?: { query?: string; tag?: string | null }) => {
    const result = await listMediaAssets({
      query: opts?.query ?? query,
      tag: opts?.tag === undefined ? activeTag ?? undefined : opts.tag ?? undefined,
    });
    if (result.success === false) {
      setError(result.error);
      return;
    }
    setAssets(result.assets);
    setAllTags(result.tags);
    setError(null);
  });

  const refreshSystem = useEffectEvent(async (opts?: { query?: string }) => {
    setSystemLoading(true);
    try {
      const result = await listSystemAssets({
        query: opts?.query ?? query,
      });
      if (result.success === false) {
        setError(result.error);
        return;
      }
      setSystemAssets(result.assets);
      setSystemFolders(result.folders);
      setError(null);
    } finally {
      setSystemLoading(false);
    }
  });

  const refreshDrive = useEffectEvent(async (opts?: {
    query?: string;
    pageToken?: string | null;
    append?: boolean;
  }) => {
    setDriveLoading(true);
    try {
      const result = await listGoogleDriveFilesAction({
        query: opts?.query ?? query,
        pageToken: opts?.pageToken ?? undefined,
      });
      if (result.success === false) {
        setError(result.error);
        return;
      }
      setDriveConnected(result.connected);
      if (!result.connected) {
        setDriveFiles([]);
        setDriveNextPage(null);
        return;
      }
      setDriveFiles((prev) =>
        opts?.append ? [...prev, ...result.files] : result.files,
      );
      setDriveNextPage(result.nextPageToken);
      setError(null);
    } finally {
      setDriveLoading(false);
    }
  });

  useEffect(() => {
    setLogos(loadBrandKit().logos);
    const onBrand = () => setLogos(loadBrandKit().logos);
    window.addEventListener(BRAND_KIT_CHANGED, onBrand);
    return () => window.removeEventListener(BRAND_KIT_CHANGED, onBrand);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const connectors = await listConnectors();
      if (!cancelled && connectors.success) {
        const drive = connectors.connectors.find((c) => c.id === "google-drive");
        setDriveConnected(drive?.status === "connected");
      }
      try {
        if (!window.localStorage.getItem(LEGACY_IMPORT_KEY)) {
          const legacy = readUserAssets(
            window.localStorage.getItem(ASSETS_STORAGE_KEY),
          );
          if (legacy.length > 0) {
            const imported = await importLegacyAssets(
              legacy.map((item) => ({
                name: item.name,
                dataUrl: item.dataUrl,
                createdAt: item.createdAt,
              })),
            );
            if (imported.success) {
              window.localStorage.setItem(LEGACY_IMPORT_KEY, "1");
              if (imported.imported > 0) {
                window.localStorage.removeItem(ASSETS_STORAGE_KEY);
              }
            }
          } else {
            window.localStorage.setItem(LEGACY_IMPORT_KEY, "1");
          }
        }
      } catch {
        /* ignore migration errors; still load DB */
      }
      if (!cancelled) {
        startTransition(() => {
          void refreshSystem({ query });
        });
      }
    })();
    return () => {
      cancelled = true;
    };
    // Initial load + legacy import only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (skipFilterFetch.current) {
      skipFilterFetch.current = false;
      return;
    }
    const handle = window.setTimeout(() => {
      startTransition(() => {
        if (source === "google-drive") {
          void refreshDrive({ query, pageToken: null, append: false });
        } else if (source === "system") {
          void refreshSystem({ query });
        } else {
          void refresh({ query, tag: activeTag });
        }
      });
    }, 220);
    return () => window.clearTimeout(handle);
  }, [query, activeTag, source]);

  const addFiles = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;
    setError(null);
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
          setError(result.error);
          reportError(new Error(result.error), result.error);
          break;
        }
      }
      await refresh();
    } catch (err) {
      setError(messages.errors.addFile);
      reportError(err, messages.errors.addFile);
    } finally {
      setUploading(false);
    }
  };

  const addToCanvas = async (item: { id: string; dataUrl: string }) => {
    if (!manager || loadingId) return;
    setLoadingId(item.id);
    setError(null);
    try {
      await manager.objects.addImage(item.dataUrl, { maxSize: 480 });
      manager.commit();
    } catch (err) {
      reportError(err, messages.errors.addAsset);
      setError(messages.errors.addAsset);
    } finally {
      setLoadingId(null);
    }
  };

  const importDriveFile = async (file: GoogleDriveImageFile) => {
    if (!manager || loadingId) return;
    setLoadingId(file.id);
    setError(null);
    try {
      const res = await fetch(
        `/api/connectors/google-drive/files/${encodeURIComponent(file.id)}`,
      );
      if (!res.ok) {
        throw new Error(messages.errors.addFile);
      }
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
        setError(imported.error);
        reportError(new Error(imported.error), imported.error);
        return;
      }
      await manager.objects.addImage(imported.asset.dataUrl, { maxSize: 480 });
      manager.commit();
      if (source === "library") await refresh();
    } catch (err) {
      reportError(err, messages.errors.addFile);
      setError(messages.errors.addFile);
    } finally {
      setLoadingId(null);
    }
  };

  const openEdit = (asset: MediaAssetDTO) => {
    setEditing(asset);
    setEditName(asset.name);
    setEditTags(asset.tags.join(", "));
  };

  const saveEdit = async () => {
    if (!editing) return;
    const result = await updateMediaAsset({
      id: editing.id,
      name: editName,
      tags: parseTagInput(editTags),
    });
    if (result.success === false) {
      setError(result.error);
      reportError(new Error(result.error), result.error);
      return;
    }
    setEditing(null);
    if (preview?.id === result.asset.id) setPreview(result.asset);
    await refresh();
  };

  const removeAsset = async (id: string) => {
    const result = await deleteMediaAsset(id);
    if (result.success === false) {
      setError(result.error);
      reportError(new Error(result.error), result.error);
      return;
    }
    if (preview?.id === id) setPreview(null);
    if (editing?.id === id) setEditing(null);
    await refresh();
  };

  const filterValue =
    source === "system"
      ? "system"
      : source === "google-drive"
        ? "google-drive"
        : activeTag
          ? `tag:${activeTag}`
          : "library";

  const searchPlaceholder =
    source === "google-drive"
      ? t("googleDrive")
      : source === "system"
        ? t("searchSystem")
        : t("searchNameOrTag");

  const systemSearchActive = query.trim().length > 0;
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

  return (
    <div className={cn(sidebarPanel, "overflow-hidden")}>
      <div className="flex items-center gap-1.5">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className={cn(sidebarFieldInput, "pl-10 pr-10")}
          />
          {query ? (
            <button
              type="button"
              title={t("clear")}
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/40 hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        <FilterMenu
          value={filterValue}
          defaultValue="system"
          ariaLabel={t("filterSource")}
          onChange={(id) => {
            if (id === "system") {
              setActiveTag(null);
              setSystemPath("");
              setSource("system");
              return;
            }
            if (id === "google-drive") {
              setActiveTag(null);
              setDriveFiles([]);
              setDriveNextPage(null);
              setSource("google-drive");
              return;
            }
            setSource("library");
            if (id === "library") {
              setActiveTag(null);
              return;
            }
            if (id.startsWith("tag:")) {
              setActiveTag(id.slice(4));
            }
          }}
          groups={[
            {
              label: t("source"),
              options: [
                {
                  id: "system",
                  label: t("system"),
                  icon: <Package className="size-4 stroke-[1.5]" />,
                },
                {
                  id: "library",
                  label: t("own"),
                  icon: <Images className="size-4 stroke-[1.5]" />,
                },
                {
                  id: "google-drive",
                  label: t("googleDrive"),
                  icon: <BrandIcon brand="googledrive" className="size-4" />,
                },
              ],
            },
            ...(source === "library" && allTags.length > 0
              ? [
                  {
                    label: t("tags"),
                    options: [
                      { id: "library", label: t("allTags") },
                      ...allTags.map((tag) => ({
                        id: `tag:${tag}`,
                        label: `#${tag}`,
                      })),
                    ],
                  },
                ]
              : []),
          ]}
        />
      </div>

      {source === "library" ? (
        <UploadOrDrop
          multiple
          disabled={!manager}
          busy={uploading}
          hint={t("pngJpgSvg")}
          onFiles={(files) => void addFiles(files)}
        />
      ) : null}

      {error ? <p className="text-[13px] text-destructive">{error}</p> : null}

      {source === "system" ? (
        systemLoading &&
        systemAssets.length === 0 &&
        systemFolders.length === 0 ? (
          <div className="flex justify-center py-10">
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {!systemSearchActive && systemPath ? (
              <div className="flex min-w-0 items-center gap-1">
                <button
                  type="button"
                  title={t("systemUp")}
                  onClick={() => setSystemPath(systemParentPath)}
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-muted/25 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                >
                  <ChevronLeft className="size-3.5" />
                </button>
                <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-hidden text-[12px] text-muted-foreground">
                  <button
                    type="button"
                    onClick={() => setSystemPath("")}
                    className="truncate rounded-md px-1.5 py-1 hover:bg-muted/40 hover:text-foreground"
                  >
                    {t("system")}
                  </button>
                  {systemBreadcrumbs.map((segment, index) => {
                    const pathTo = systemBreadcrumbs
                      .slice(0, index + 1)
                      .join("/");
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
              <p className="py-8 text-center text-[13px] text-muted-foreground">
                {systemSearchActive
                  ? t("systemSearchEmpty")
                  : systemPath
                    ? t("systemFolderEmpty")
                    : t("systemEmpty")}
              </p>
            ) : (
              <>
                {systemChildFolders.length > 0 ? (
                  <GallerySection
                    title={`${t("systemFolders")} · ${systemChildFolders.length}`}
                  >
                    {systemChildFolders.map((folder) => (
                      <FolderTile
                        key={folder.id}
                        name={folder.name}
                        onOpen={() => setSystemPath(folder.id)}
                      />
                    ))}
                  </GallerySection>
                ) : null}

                {systemFiles.length > 0 ? (
                  <GallerySection
                    title={`${
                      systemSearchActive
                        ? t("system")
                        : systemPath
                          ? systemBreadcrumbs[systemBreadcrumbs.length - 1] ||
                            t("system")
                          : t("system")
                    } · ${systemFiles.length}`}
                  >
                    {systemFiles.map((item) => (
                      <AssetTile
                        key={item.id}
                        name={
                          systemSearchActive && item.folder
                            ? `${item.folder}/${item.name}`
                            : item.name
                        }
                        dataUrl={item.url}
                        busy={loadingId === item.id}
                        disabled={loadingId !== null}
                        onAdd={() =>
                          void addToCanvas({ id: item.id, dataUrl: item.url })
                        }
                      />
                    ))}
                  </GallerySection>
                ) : null}
              </>
            )}
          </>
        )
      ) : source === "google-drive" ? (
        !driveConnected ? (
          <p className="py-8 text-center text-[13px] text-muted-foreground">
            {t("driveDisconnected")}
          </p>
        ) : driveLoading && driveFiles.length === 0 ? (
          <div className="flex justify-center py-10">
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          </div>
        ) : driveFiles.length === 0 ? (
          <p className="py-8 text-center text-[13px] text-muted-foreground">
            {t("driveEmpty")}
          </p>
        ) : (
          <>
            <GallerySection title={`${t("googleDrive")} · ${driveFiles.length}`}>
              {driveFiles.map((file) => (
                <AssetTile
                  key={file.id}
                  name={file.name}
                  dataUrl={driveThumbUrl(file.id)}
                  busy={loadingId === file.id}
                  disabled={loadingId !== null}
                  onAdd={() => void importDriveFile(file)}
                />
              ))}
            </GallerySection>
            {driveNextPage ? (
              <button
                type="button"
                disabled={driveLoading}
                className={cn(sidebarActionBtn, "w-full")}
                onClick={() =>
                  void refreshDrive({
                    query,
                    pageToken: driveNextPage,
                    append: true,
                  })
                }
              >
                {driveLoading ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : null}
                {t("driveLoadMore")}
              </button>
            ) : null}
          </>
        )
      ) : (
        <>
          {logos.length > 0 ? (
            <GallerySection title={t("brandLogos")}>
              {logos.map((item) => (
                <AssetTile
                  key={item.id}
                  name={item.name}
                  dataUrl={item.dataUrl}
                  busy={loadingId === item.id}
                  disabled={loadingId !== null}
                  onAdd={() => void addToCanvas(item)}
                />
              ))}
            </GallerySection>
          ) : null}

          {pending && assets.length === 0 ? (
            <div className="flex justify-center py-10">
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
            </div>
          ) : assets.length === 0 ? (
            logos.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-muted-foreground">
                {t("libraryHint")}
              </p>
            ) : null
          ) : (
            <GallerySection title={`${t("own")} · ${assets.length}`}>
              {assets.map((item) => (
                <AssetTile
                  key={item.id}
                  name={item.name}
                  dataUrl={item.dataUrl}
                  busy={loadingId === item.id}
                  disabled={loadingId !== null}
                  onAdd={() => void addToCanvas(item)}
                  onPreview={() => setPreview(item)}
                  onEdit={() => openEdit(item)}
                  onRemove={() => void removeAsset(item.id)}
                />
              ))}
            </GallerySection>
          )}
        </>
      )}

      <Dialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-w-md gap-4 rounded-[1.5rem] p-5 sm:max-w-md">
          <DialogHeader className="gap-1 pr-6">
            <DialogTitle className="truncate text-[15px]">
              {preview?.name}
            </DialogTitle>
          </DialogHeader>
          {preview ? (
            <div className="flex flex-col gap-3.5">
              <div className="flex max-h-72 items-center justify-center overflow-hidden rounded-[1.25rem] bg-muted/60 p-4 dark:bg-muted/25">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview.dataUrl}
                  alt={preview.name}
                  className="max-h-64 max-w-full object-contain"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {preview.tags.length > 0 ? (
                  preview.tags.map((tag) => (
                    <span
                      key={tag}
                      className="h-7 rounded-md bg-muted/60 px-2.5 text-[12px] leading-7 text-muted-foreground dark:bg-muted/25"
                    >
                      #{tag}
                    </span>
                  ))
                ) : (
                  <span className="text-[12px] text-muted-foreground">{t("noTags")}</span>
                )}
              </div>
              <p className="text-[12px] text-muted-foreground">
                {[
                  preview.width && preview.height
                    ? `${preview.width}×${preview.height}`
                    : null,
                  formatBytes(preview.bytes),
                  preview.mimeType,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          ) : null}
          <DialogFooter className="mx-0 mb-0 gap-2 border-0 bg-transparent px-0 pt-2 pb-0 sm:flex-row sm:items-center sm:justify-between">
            <div className={cn(sidebarSegmented, "w-auto shrink-0")}>
              <button
                type="button"
                className={cn(
                  sidebarSegmentedItem,
                  "px-3.5",
                  sidebarSegmentedItemIdle,
                )}
                onClick={() => preview && openEdit(preview)}
              >
                <Pencil className="mr-1.5 size-3.5" />
                {t("edit")}
              </button>
              <button
                type="button"
                className={cn(
                  sidebarSegmentedItem,
                  "px-3.5 text-destructive",
                  sidebarSegmentedItemIdle,
                )}
                onClick={() => preview && void removeAsset(preview.id)}
              >
                <Trash2 className="mr-1.5 size-3.5" />
                Delete
              </button>
            </div>
            <button
              type="button"
              disabled={!manager || !preview}
              className={cn(sidebarActionBtn, "px-4")}
              onClick={() => preview && void addToCanvas(preview)}
            >
              <Plus className="size-3.5" />
              {t("addToCanvas")}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-sm gap-4 rounded-[1.5rem] p-5">
          <DialogHeader className="gap-1 pr-6">
            <DialogTitle className="text-[15px]">{t("editAsset")}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder={t("name")}
              className={sidebarFieldInput}
            />
            <input
              value={editTags}
              onChange={(e) => setEditTags(e.target.value)}
              placeholder={t("tagsComma")}
              className={sidebarFieldInput}
            />
          </div>
          <DialogFooter className="mx-0 mb-0 gap-2 border-0 bg-transparent px-0 pt-2 pb-0 sm:flex-row">
            <button
              type="button"
              className={cn(sidebarActionBtn, "flex-1")}
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className={cn(
                sidebarActionBtn,
                "flex-1 bg-foreground text-background hover:bg-foreground/90 dark:hover:bg-foreground/90",
              )}
              onClick={() => void saveEdit()}
            >
              Save
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FolderTile({
  name,
  onOpen,
}: {
  name: string;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      title={name}
      onClick={onOpen}
      className={cn(
        "flex aspect-square min-w-0 w-full flex-col items-center justify-center gap-1.5 rounded-xl bg-muted/50 p-2 transition-colors dark:bg-muted/30",
        "hover:bg-muted/80 dark:hover:bg-muted/40",
      )}
    >
      <Folder className="size-6 stroke-[1.5] text-muted-foreground" />
      <span className="line-clamp-2 w-full px-0.5 text-center text-[11px] leading-tight text-foreground">
        {name}
      </span>
    </button>
  );
}

function AssetTile({
  name,
  dataUrl,
  busy,
  disabled,
  onAdd,
  onPreview,
  onEdit,
  onRemove,
}: {
  name: string;
  dataUrl: string;
  busy: boolean;
  disabled: boolean;
  onAdd: () => void;
  onPreview?: () => void;
  onEdit?: () => void;
  onRemove?: () => void;
}) {
  const t = useTranslations("editor.assets");
  return (
    <div className="group relative min-w-0">
      <button
        type="button"
        title={name}
        disabled={disabled}
        draggable={!disabled && !busy}
        onDragStart={(event) => {
          beginImageDrag(dataUrl);
          event.dataTransfer.effectAllowed = "copy";
          event.dataTransfer.setData("text/plain", "deckva-image");
        }}
        onDragEnd={() => endImageDrag()}
        onClick={onAdd}
        className={cn(
          "flex aspect-square min-w-0 w-full items-center justify-center rounded-xl bg-muted/50 p-2 transition-colors dark:bg-muted/30",
          "hover:bg-muted/80 dark:hover:bg-muted/40 disabled:opacity-50",
        )}
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin text-muted-foreground/50" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={dataUrl}
            alt={name}
            className="size-full object-contain"
            draggable={false}
          />
        )}
      </button>
      <div className="absolute right-1 top-1 flex flex-col gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
        {onPreview ? (
          <button
            type="button"
            title={t("preview")}
            onClick={(e) => {
              e.stopPropagation();
              onPreview();
            }}
            className="flex size-6 items-center justify-center rounded-md bg-background/90 text-muted-foreground hover:text-foreground"
          >
            <Eye className="size-3" />
          </button>
        ) : null}
        {onEdit ? (
          <button
            type="button"
            title={t("edit")}
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="flex size-6 items-center justify-center rounded-md bg-background/90 text-muted-foreground hover:text-foreground"
          >
            <Pencil className="size-3" />
          </button>
        ) : null}
        {onRemove ? (
          <button
            type="button"
            title={t("remove")}
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="flex size-6 items-center justify-center rounded-md bg-background/90 text-muted-foreground hover:text-foreground"
          >
            <Trash2 className="size-3" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
