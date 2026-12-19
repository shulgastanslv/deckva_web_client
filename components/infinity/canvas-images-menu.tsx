"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { type MediaAssetListItem } from "@/actions/assets";
import { useMediaAssetsQuery } from "@/lib/studio/query-hooks";
import { useSession } from "next-auth/react";
import { ImageIcon } from "@/components/icons/image";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { ShapesIcon as Shapes } from "@/components/icons/shapes";
import { useInfinityManager } from "@/context/infinity-canvas";
import { messages } from "@/lib/messages";

const itemClass =
  "cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal";

export function CanvasImagesMenuItems({
  placePoint,
  onPlaced,
}: {
  placePoint: () => { left: number; top: number };
  onPlaced?: () => void;
}) {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const { status } = useSession();
  const [canvasImages, setCanvasImages] = useState<
    ReturnType<NonNullable<typeof manager>["listCanvasImages"]>
  >([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const assetsQuery = useMediaAssetsQuery(
    status === "authenticated" && libraryOpen,
    24,
  );
  const library: MediaAssetListItem[] = assetsQuery.data ?? [];
  const libraryLoaded = assetsQuery.isFetched;
  const libraryLoading = assetsQuery.isLoading;

  const refreshCanvas = () => {
    setCanvasImages(manager?.listCanvasImages() ?? []);
  };

  const loadLibrary = async () => {
    setLibraryOpen(true);
    if (assetsQuery.isError) {
      toast.error(assetsQuery.error.message || messages.errors.generic);
    }
  };

  useEffect(() => {
    setCanvasImages(manager?.listCanvasImages() ?? []);
  }, [manager]);

  useEffect(() => {
    if (!assetsQuery.isError) return;
    toast.error(assetsQuery.error.message || messages.errors.generic);
  }, [assetsQuery.error, assetsQuery.isError]);

  const placeAsset = async (asset: MediaAssetListItem) => {
    if (!manager) return;
    const { left, top } = placePoint();
    await manager.addImageFromUrl(asset.dataUrl, left, top);
    onPlaced?.();
  };

  return (
    <>
      <DropdownMenuSub
        onOpenChange={(open) => {
          if (open) refreshCanvas();
        }}
      >
        <DropdownMenuSubTrigger className={itemClass}>
          <ImageIcon className="size-5 stroke-[1.5] text-muted-foreground" />
          {t("canvasImages")}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent
          sideOffset={6}
          className="w-64 overflow-hidden rounded-2xl p-1.5"
        >
          <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-normal uppercase tracking-wide text-muted-foreground">
            {t("canvasImages")}
          </DropdownMenuLabel>
          {canvasImages.length === 0 ? (
            <p className="px-2.5 py-3 text-[13px] leading-relaxed text-muted-foreground">
              {t("canvasImagesEmpty")}
            </p>
          ) : (
            <div className="max-h-64 overflow-y-auto overscroll-contain">
              {canvasImages.map((row) => (
                <DropdownMenuItem
                  key={`${row.kind}-${row.index}`}
                  className={itemClass}
                  onSelect={() => manager?.selectObjectAt(row.index)}
                >
                  {row.previewUrl ? (
                    <img
                      src={row.previewUrl}
                      alt=""
                      className="size-8 shrink-0 rounded-md object-cover"
                    />
                  ) : (
                    <span className="size-8 shrink-0 rounded-md bg-muted/50" />
                  )}
                  <span className="min-w-0 truncate">{row.name}</span>
                </DropdownMenuItem>
              ))}
            </div>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>

      <DropdownMenuSub
        onOpenChange={(open) => {
          if (open) void loadLibrary();
        }}
      >
        <DropdownMenuSubTrigger className={itemClass}>
          <Shapes className="size-5 stroke-[1.5] text-muted-foreground" />
          {t("libraryImages")}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent
          sideOffset={6}
          className="w-64 overflow-hidden rounded-2xl p-1.5"
        >
          <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-normal uppercase tracking-wide text-muted-foreground">
            {t("libraryImages")}
          </DropdownMenuLabel>
          {libraryLoading && !libraryLoaded ? (
            <div className="flex items-center justify-center px-2.5 py-6 text-muted-foreground">
              <Loader2 className="size-5 animate-spin stroke-[1.5]" />
            </div>
          ) : library.length === 0 ? (
            <p className="px-2.5 py-3 text-[13px] leading-relaxed text-muted-foreground">
              {t("libraryImagesEmpty")}
            </p>
          ) : (
            <div className="max-h-64 overflow-y-auto overscroll-contain">
              {library.map((asset) => (
                <DropdownMenuItem
                  key={asset.id}
                  className={itemClass}
                  onSelect={() => void placeAsset(asset)}
                >
                  <img
                    src={asset.dataUrl}
                    alt=""
                    className="size-8 shrink-0 rounded-md object-cover"
                  />
                  <span className="min-w-0 truncate">{asset.name}</span>
                </DropdownMenuItem>
              ))}
            </div>
          )}
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </>
  );
}
