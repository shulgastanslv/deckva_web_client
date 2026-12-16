"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  createMediaAsset,
  deleteMediaAsset,
  listMediaAssets,
  type MediaAssetListItem,
} from "@/actions/assets";
import { ImagePlusIcon as ImagePlus } from "@/components/icons/image-plus";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { UploadIcon as Upload } from "@/components/icons/upload";
import {
  StudioPageFrame,
  studioListBody,
  studioListColsAssets,
  studioListHead,
  studioListRow,
  studioPageHeader,
  studioPageSubtitle,
  studioPageTitle,
} from "@/components/studio/ui/page-ui";
import { Button } from "@/components/ui/button";
import { MEDIA_ASSET_MAX_BYTES } from "@/lib/assets/media-asset-schema";
import { fileToDataUrl } from "@/lib/studio/pending-assets";
import { formatLibrarySize } from "@/lib/studio/library-format";
import { cn } from "@/lib/utils";
import { messages } from "@/lib/messages";

type RowStatus = "uploading" | "ready";

type AssetRow = {
  id: string;
  name: string;
  url: string;
  size: number | null;
  status: RowStatus;
  persisted: boolean;
};

const ACCEPT = "image/png,image/jpeg,image/jpg,image/webp,image/gif";

function fromListItem(row: MediaAssetListItem): AssetRow {
  return {
    id: row.id,
    name: row.name,
    url: row.dataUrl,
    size: row.bytes,
    status: "ready",
    persisted: true,
  };
}

export function StudioAssetsPage() {
  const t = useTranslations("studio.assets");
  const tn = useTranslations("studio.nav");
  const tb = useTranslations("studio.browse");
  const tc = useTranslations("common");
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const inputRef = useRef<HTMLInputElement>(null);
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);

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

  const addFiles = (files: FileList | File[]) => {
    if (!signedIn) return;
    const batch = Array.from(files).filter(
      (file) =>
        file.type.startsWith("image/") && file.size <= MEDIA_ASSET_MAX_BYTES,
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
          size: file.size,
          status: "uploading",
          persisted: false,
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

  return (
    <StudioPageFrame>
      <div className={studioPageHeader}>
        <div className="min-w-0 space-y-1">
          <h1 className={studioPageTitle}>{tn("assets")}</h1>
          <p className={studioPageSubtitle}>{t("uploadHint")}</p>
        </div>
        <Button
          type="button"
          disabled={!signedIn}
          className="gap-1.5"
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="size-4 stroke-[1.5]" />
          {t("tabs.uploaded")}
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

      {!signedIn ? (
        <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
      ) : (
        <>
          <button
            type="button"
            onDragEnter={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragOver={(e) => e.preventDefault()}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-md bg-muted/30 px-4 py-6 text-center transition-colors",
              dragging ? "bg-muted/50" : "hover:bg-muted/40",
            )}
          >
            <ImagePlus className="size-6 stroke-[1.5] text-muted-foreground" />
            <span className="text-[13px] text-muted-foreground">
              {t("uploadHint")}
            </span>
          </button>

          {loading ? (
            <p className="text-[14px] text-muted-foreground">{tc("loading")}</p>
          ) : assets.length === 0 ? (
            <p className="text-center text-[13px] text-muted-foreground">
              {t("emptyTable")}
            </p>
          ) : (
            <div className="w-full min-w-0">
              <div className={cn(studioListColsAssets, studioListHead)}>
                <span>{tb("colName")}</span>
                <span>{t("colStatus")}</span>
                <span className="text-right">{tb("colSize")}</span>
                <span aria-hidden className="size-8" />
              </div>
              <ul className={studioListBody}>
                {assets.map((asset) => (
                  <li
                    key={asset.id}
                    className={cn(studioListColsAssets, studioListRow)}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="size-10 shrink-0 overflow-hidden rounded-md bg-muted/40">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={asset.url}
                          alt=""
                          className="size-full object-cover"
                        />
                      </div>
                      <span className="min-w-0 truncate text-[13px] text-foreground">
                        {asset.name}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "text-[13px]",
                        asset.status === "uploading"
                          ? "text-muted-foreground"
                          : "text-foreground",
                      )}
                    >
                      {asset.status === "uploading"
                        ? t("converting")
                        : t("ready")}
                    </span>
                    <span className="text-right text-[13px] text-muted-foreground">
                      {formatLibrarySize(asset.size)}
                    </span>
                    <button
                      type="button"
                      aria-label={t("delete")}
                      disabled={asset.status === "uploading"}
                      onClick={() => void removeAsset(asset.id)}
                      className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/50 hover:text-destructive disabled:opacity-40"
                    >
                      <Trash className="size-4 stroke-[1.5]" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </StudioPageFrame>
  );
}
