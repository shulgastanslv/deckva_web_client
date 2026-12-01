"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Image as FabricImage } from "fabric";
import { CropIcon as Crop } from "@/components/icons/crop";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { ScanSearchIcon as ScanSearch } from "@/components/icons/scan-search";
import { ImageCropDialog } from "@/components/canvas/image-crop-dialog";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { Segmented } from "@/components/canvas/right-sidebar/chips";
import { Button } from "@/components/ui/button";
import { useCanvasManager } from "@/context/canvas-manager";
import { upscaleImage, type UpscaleScale } from "@/actions/image-tools";
import type { CropAspect } from "@/components/image-crop";
import { getActiveImageSource } from "@/lib/image/apply-deckva-tools";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import { useCanvasStore } from "@/store/useCanvasStore";

type BgImage = FabricImage & { swibpOriginalSrc?: string };

function readBackgroundImage(manager: ReturnType<typeof useCanvasManager>): BgImage | null {
  const bg = manager?.canvas.backgroundImage;
  return bg instanceof FabricImage ? (bg as BgImage) : null;
}

export function BackgroundImageTools() {
  const t = useTranslations("editor.background");
  const ti = useTranslations("editor.inspector");
  const manager = useCanvasManager();
  const currentSlideId = useCanvasStore((s) => s.currentSlideId);
  const canvasDimensions = useCanvasStore((s) => s.canvasDimensions);
  const [hasImage, setHasImage] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [scale, setScale] = useState<UpscaleScale>(2);
  const [busy, setBusy] = useState<"crop" | "upscale" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sync = () => {
    setHasImage(Boolean(readBackgroundImage(manager)));
  };

  useEffect(() => {
    sync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manager, currentSlideId]);

  useEffect(() => {
    if (!manager) return;
    return manager.on("change", () => sync());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manager]);

  const aspects = useMemo<CropAspect[]>(() => {
    const slide =
      canvasDimensions.width > 0 && canvasDimensions.height > 0
        ? canvasDimensions.width / canvasDimensions.height
        : null;
    return [
      ...(slide ? [{ label: t("slideAspect"), value: slide }] : []),
      { label: "Original", value: null },
      { label: "1:1", value: 1 },
      { label: "4:5", value: 4 / 5 },
      { label: "9:16", value: 9 / 16 },
      { label: "16:9", value: 16 / 9 },
    ];
  }, [canvasDimensions.height, canvasDimensions.width, t]);

  if (!hasImage) return null;

  const openCrop = () => {
    const bg = readBackgroundImage(manager);
    if (!bg) return;
    try {
      setError(null);
      setCropSrc(bg.swibpOriginalSrc || getActiveImageSource(bg));
    } catch (err) {
      reportError(err, messages.errors.imageTool);
      setError(err instanceof Error ? err.message : messages.errors.imageTool);
    }
  };

  const applyCrop = async (dataUrl: string) => {
    if (!manager) return;
    const bg = readBackgroundImage(manager);
    const original = bg?.swibpOriginalSrc || (bg ? getActiveImageSource(bg) : dataUrl);
    setBusy("crop");
    try {
      await manager.setBackground({ type: "image", url: dataUrl }, { originalSrc: original });
      sync();
    } finally {
      setBusy(null);
    }
  };

  const resetCrop = async () => {
    if (!manager) return;
    const bg = readBackgroundImage(manager);
    const original = bg?.swibpOriginalSrc;
    if (!original) return;
    setBusy("crop");
    try {
      await manager.setBackground({ type: "image", url: original }, { originalSrc: original });
      sync();
    } finally {
      setBusy(null);
    }
  };

  const runUpscale = async () => {
    if (!manager || busy) return;
    const bg = readBackgroundImage(manager);
    if (!bg) return;
    setBusy("upscale");
    setError(null);
    try {
      const src = getActiveImageSource(bg);
      const original = bg.swibpOriginalSrc || src;
      const { dataUrl } = await upscaleImage({ source: src, scale });
      await manager.setBackground({ type: "image", url: dataUrl }, { originalSrc: original });
      sync();
    } catch (err) {
      const message = err instanceof Error ? err.message : messages.errors.imageTool;
      reportError(err, message);
      setError(message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-2.5 border-t border-border/40 pt-2.5">
      <div className="flex gap-1.5">
        <SidebarTip label={ti("crop")} className="min-w-0 flex-1">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-full justify-center gap-2 rounded-md text-[13px] font-normal"
            disabled={Boolean(busy)}
            onClick={openCrop}
          >
            {busy === "crop" ? (
              <Loader2 className="size-5 animate-spin stroke-[1.5]" />
            ) : (
              <Crop className="size-5 stroke-[1.5]" />
            )}
            {ti("crop")}
          </Button>
        </SidebarTip>
      </div>

      <div className="flex flex-col gap-1.5">
        <p className="text-[12px] font-normal text-muted-foreground">{ti("enhance")}</p>
        <div className="flex gap-1.5">
          <Segmented
            value={String(scale)}
            options={([2, 3, 4] as UpscaleScale[]).map((value) => ({
              id: String(value),
              label: `${value}×`,
            }))}
            onChange={(id) => setScale(Number(id) as UpscaleScale)}
            className="flex-1"
          />
          <SidebarTip
            label={busy === "upscale" ? ti("upscale") : `${ti("upscale")} ${scale}×`}
            className="shrink-0"
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="gap-1.5 rounded-md bg-muted/40 px-3 text-[13px] font-normal"
              disabled={Boolean(busy)}
              onClick={() => void runUpscale()}
            >
              {busy === "upscale" ? (
                <Loader2 className="size-5 animate-spin stroke-[1.5]" />
              ) : (
                <ScanSearch className="size-5 stroke-[1.5]" />
              )}
              {ti("upscale")}
            </Button>
          </SidebarTip>
        </div>
      </div>

      {error ? <p className="text-[13px] leading-snug text-destructive">{error}</p> : null}

      <ImageCropDialog
        open={Boolean(cropSrc)}
        src={cropSrc}
        aspects={aspects}
        onOpenChange={(open) => {
          if (!open) setCropSrc(null);
        }}
        onApply={applyCrop}
        onReset={resetCrop}
      />
    </div>
  );
}
