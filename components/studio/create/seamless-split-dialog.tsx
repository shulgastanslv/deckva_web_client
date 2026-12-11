"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ImagesIcon as Images } from "@/components/icons/images";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PillSlider } from "@/components/ui/pill-slider";
import { ChoosePhotoDropdown } from "@/components/studio/create/choose-photo-dropdown";
import { SeamlessCropPreview } from "@/components/studio/create/seamless-crop-preview";
import {
  loadImageElement,
  recommendSeamlessSlideCount,
  sliceImageToDataUrls,
  type SeamlessCropFrame,
  type SeamlessLayout,
  type SeamlessQualityPlan,
} from "@/lib/canvas/seamless-split";
import { CANVAS_RATIOS, STUDIO_RATIO_KEYS, type RatioKey } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Keep full photo detail for crop/slice (matches fileToDataUrl default). */
const PHOTO_MAX_EDGE = 4096;

type Props = {
  open: boolean;
  busy?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (input: {
    slices: string[];
    aspectRatio: RatioKey;
    slidesCount: number;
    layout: SeamlessLayout;
    width: number;
    height: number;
  }) => void;
};

export function SeamlessSplitDialog({
  open,
  busy,
  onOpenChange,
  onConfirm,
}: Props) {
  const t = useTranslations("studio.create");
  const [fileUrl, setFileUrl] = useState("");
  const [imageSize, setImageSize] = useState<{ w: number; h: number } | null>(
    null,
  );
  const [count, setCount] = useState(5);
  const [layout, setLayout] = useState<SeamlessLayout>("panorama");
  const [ratio, setRatio] = useState<RatioKey>("4:5");
  const [zoom, setZoom] = useState(1);
  const [frame, setFrame] = useState<SeamlessCropFrame | null>(null);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    if (!open) {
      setFileUrl("");
      setImageSize(null);
      setWorking(false);
      setFrame(null);
      setZoom(1);
    }
  }, [open]);

  useEffect(() => {
    setZoom(1);
    setFrame(null);
  }, [fileUrl, layout, ratio]);

  useEffect(() => {
    if (!fileUrl) {
      setImageSize(null);
      return;
    }
    let cancelled = false;
    void loadImageElement(fileUrl)
      .then((img) => {
        if (cancelled) return;
        setImageSize({
          w: img.naturalWidth || img.width,
          h: img.naturalHeight || img.height,
        });
      })
      .catch(() => {
        if (!cancelled) setImageSize(null);
      });
    return () => {
      cancelled = true;
    };
  }, [fileUrl]);

  const slideSize = useMemo(() => {
    const size = CANVAS_RATIOS[ratio];
    return { width: size.width, height: size.height };
  }, [ratio]);

  const quality: SeamlessQualityPlan | null = useMemo(() => {
    if (!imageSize) return null;
    return recommendSeamlessSlideCount(
      imageSize.w,
      imageSize.h,
      slideSize,
      "horizontal",
      layout,
      frame,
    );
  }, [imageSize, slideSize, layout, frame]);

  // New photo / ratio / layout → suggest the quality-safe count (default crop).
  useEffect(() => {
    if (!imageSize) return;
    const plan = recommendSeamlessSlideCount(
      imageSize.w,
      imageSize.h,
      slideSize,
      "horizontal",
      layout,
      null,
    );
    setCount(plan.recommended);
  }, [fileUrl, imageSize, slideSize, layout]);

  // Zoom / pan can shrink the crop — clamp if the current count would upscale.
  useEffect(() => {
    if (!quality) return;
    setCount((current) => Math.min(current, quality.sliderMax));
  }, [quality]);

  const onFrameChange = useCallback((next: SeamlessCropFrame) => {
    setFrame(next);
  }, []);

  const run = async () => {
    if (!fileUrl || working || busy) return;
    setWorking(true);
    try {
      const slidesCount = quality
        ? Math.min(count, quality.sliderMax)
        : count;
      const { dataUrls, width, height } = await sliceImageToDataUrls(
        fileUrl,
        slidesCount,
        slideSize,
        "horizontal",
        layout,
        frame,
      );
      onConfirm({
        slices: dataUrls,
        aspectRatio: ratio,
        slidesCount: dataUrls.length,
        layout,
        width,
        height,
      });
    } finally {
      setWorking(false);
    }
  };

  const sliderMax = quality?.sliderMax ?? 10;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 p-0">
        <DialogHeader className="border-b border-border/40 px-5 py-4 text-left">
          <DialogTitle className="flex items-center gap-2">
            <Images className="size-5 stroke-[1.5]" />
            {t("seamlessDialogTitle")}
          </DialogTitle>
          <DialogDescription>{t("seamlessDialogDescription")}</DialogDescription>
        </DialogHeader>

        <div className="max-h-[min(70dvh,36rem)] space-y-3 overflow-y-auto px-5 py-4">
          <ChoosePhotoDropdown
            value={fileUrl || null}
            onChange={setFileUrl}
            disabled={working || busy}
            maxEdge={PHOTO_MAX_EDGE}
          />

          {fileUrl ? (
            <SeamlessCropPreview
              src={fileUrl}
              count={Math.min(count, sliderMax)}
              axis="horizontal"
              layout={layout}
              slideSize={slideSize}
              zoom={zoom}
              onFrameChange={onFrameChange}
            />
          ) : null}

          <div className="space-y-1.5">
            <p className="text-[12px] text-muted-foreground">{t("seamlessCrop")}</p>
            <Select
              value={layout}
              onValueChange={(next) => {
                if (next === "panorama" || next === "collage") setLayout(next);
              }}
            >
              <SelectTrigger className="w-full rounded-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                position="popper"
                className="w-(--radix-select-trigger-width)"
              >
                <SelectItem value="panorama">{t("seamlessPanorama")}</SelectItem>
                <SelectItem value="collage">{t("seamlessCollage")}</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-[11px] leading-snug text-muted-foreground">
              {layout === "panorama"
                ? t("seamlessPanoramaHint")
                : t("seamlessCollageHint")}
            </p>
          </div>

          <PillSlider
            label={t("seamlessSlides")}
            value={Math.min(count, sliderMax)}
            min={2}
            max={sliderMax}
            step={1}
            onValueChange={setCount}
          />

          {quality ? (
            <p className="text-[11px] leading-snug text-muted-foreground">
              {quality.canMeetTarget
                ? t("seamlessQualityOk", { n: quality.maxWithoutUpscale })
                : t("seamlessQualityWarn")}
            </p>
          ) : null}

          {fileUrl ? (
            <PillSlider
              label={t("seamlessZoom")}
              value={zoom}
              min={1}
              max={3}
              step={0.05}
              onValueChange={setZoom}
            />
          ) : null}

          <div className="space-y-1.5">
            <p className="text-[12px] text-muted-foreground">{t("ratio")}</p>
            <Select
              value={ratio}
              onValueChange={(next) => {
                if ((STUDIO_RATIO_KEYS as readonly string[]).includes(next)) {
                  setRatio(next as RatioKey);
                }
              }}
            >
              <SelectTrigger className="w-full rounded-md">
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                position="popper"
                className="w-(--radix-select-trigger-width)"
              >
                {STUDIO_RATIO_KEYS.map((key) => (
                  <SelectItem key={key} value={key}>
                    {key}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[11px] leading-snug text-muted-foreground">
              {t("seamlessRatioHint")}
            </p>
          </div>
        </div>

        <DialogFooter className="border-t border-border/40 px-5 py-3">
          <Button
            type="button"
            variant="ghost"
            disabled={working || busy}
            onClick={() => onOpenChange(false)}
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            disabled={!fileUrl || !frame || working || busy}
            className={cn("rounded-md")}
            onClick={() => void run()}
          >
            {working ? <Loader2 className="size-4 animate-spin" /> : null}
            {t("seamlessCreate")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
