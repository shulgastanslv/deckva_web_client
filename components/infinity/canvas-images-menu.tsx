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
import { listMediaAssets, type MediaAssetListItem } from "@/actions/assets";
import { ImageIcon } from "@/components/icons/image";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { ShapesIcon as Shapes } from "@/components/icons/shapes";
import { useInfinityManager } from "@/context/infinity-canvas";
import { messages } from "@/lib/messages";

const itemClass =
  "cursor-pointer gap-2 rounded-md px-2.5 py-2.5 text-[13px] font-normal";

/** Submenus: images already on the canvas, and library assets to place. */
export function CanvasImagesMenuItems({
  placePoint,
  onPlaced,
}: {
  placePoint: () => { left: number; top: number };
  onPlaced?: () => void;
}) {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const [canvasImages, setCanvasImages] = useState<
    ReturnType<NonNullable<typeof manager>["listCanvasImages"]>
  >([]);
  const [library, setLibrary] = useState<MediaAssetListItem[]>([]);
  const [libraryLoaded, setLibraryLoaded] = useState(false);
  const [libraryLoading, setLibraryLoading] = useState(false);

  const refreshCanvas = () => {
    setCanvasImages(manager?.listCanvasImages() ?? []);
  };

  const loadLibrary = async () => {
    if (libraryLoaded || libraryLoading) return;
    setLibraryLoading(true);
    try {
      const result = await listMediaAssets({ take: 24 });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      setLibrary(result.assets);
      setLibraryLoaded(true);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : messages.errors.generic,
      );
    } finally {
      setLibraryLoading(false);
    }
  };

  useEffect(() => {
    refreshCanvas();
    // Snapshot when the parent menu mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manager]);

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
                    // eslint-disable-next-line @next/next/no-img-element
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
                  {/* eslint-disable-next-line @next/next/no-img-element */}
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
