"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  setMediaAssetPublic,
  type MediaAssetListItem,
  type MediaFolderListItem,
} from "@/actions/assets";
import { GlobeIcon as Globe } from "@/components/icons/globe";
import { LockIcon as Lock } from "@/components/icons/lock";
import { FolderIcon as Folder } from "@/components/icons/folder";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";
import { ShareNodesIcon } from "@/components/icons/share-nodes";
import { StarIcon as Star } from "@/components/icons/star";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { ShareWorkDialog } from "@/components/studio/share-work-dialog";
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
import { queryKeys } from "@/lib/keys";
import { useInvalidateStudioQueries } from "@/lib/studio/query-hooks";

import {
  fromListItem,
  type AssetRow,
} from "@/components/studio/pages/studio-assets-model";

export function StudioAssetsMenu({
  asset,
  folders,
  favorites,
  toggleFavorite,
  moveAsset,
  removeAsset,
  setAssets,
}: {
  asset: AssetRow;
  folders: MediaFolderListItem[];
  favorites: Set<string>;
  toggleFavorite: (id: string) => void;
  moveAsset: (id: string, nextFolderId: string | null) => Promise<void>;
  removeAsset: (id: string) => Promise<void>;
  setAssets: Dispatch<SetStateAction<AssetRow[]>>;
}) {
  const t = useTranslations("studio.assets");
  const tc = useTranslations("common");
  const [shareOpen, setShareOpen] = useState(false);
  const queryClient = useQueryClient();
  const invalidate = useInvalidateStudioQueries();

  return (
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
        {asset.persisted && asset.isPublic && (
          <DropdownMenuItem className="cursor-pointer gap-2" onSelect={() => setShareOpen(true)}>
            <ShareNodesIcon className="size-5 stroke-[1.5]" />
            {tc("share")}
          </DropdownMenuItem>
        )}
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
                queryClient.setQueriesData<MediaAssetListItem[]>(
                  { queryKey: queryKeys.assets.all },
                  (prev) =>
                    prev
                      ? prev.map((row) =>
                          row.id === asset.id ? result.asset : row,
                        )
                      : prev,
                );
                void invalidate.publicFeed();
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
      {shareOpen && (
        <ShareWorkDialog
          target={{ source: "asset", id: asset.id }}
          onClose={() => setShareOpen(false)}
        />
      )}
    </DropdownMenu>
  );
}
