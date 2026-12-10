"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  sliceImageToDataUrls,
  type SeamlessCropFrame,
  type SeamlessLayout,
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
  const [fileUrl, setFileUrl] = useState("");
  const [count, setCount] = useState(5);
  const [layout, setLayout] = useState<SeamlessLayout>("panorama");
  const [ratio, setRatio] = useState<RatioKey>("4:5");
  const [zoom, setZoom] = useState(1);
  const [frame, setFrame] = useState<SeamlessCropFrame | null>(null);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    if (!open) {
      setFileUrl("");
      setWorking(false);
      setFrame(null);
      setZoom(1);
    }
  }, [open]);

  useEffect(() => {
    setZoom(1);
    setFrame(null);
  }, [fileUrl, count, layout, ratio]);

  const slideSize = useMemo(() => {
    const size = CANVAS_RATIOS[ratio];
    return { width: size.width, height: size.height };
  }, [ratio]);

  const onFrameChange = useCallback((next: SeamlessCropFrame) => {
    setFrame(next);
  }, []);

  const run = async () => {
    if (!fileUrl || working || busy) return;
    setWorking(true);
    try {
      const { dataUrls, width, height } = await sliceImageToDataUrls(
        fileUrl,
        count,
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 p-0">
        <DialogHeader className="border-b border-border/40 px-5 py-4 text-left">
          <DialogTitle className="flex items-center gap-2">
            <Images className="size-5 stroke-[1.5]" />
            Seamless photo split
          </DialogTitle>
          <DialogDescription>
            Place the crop, check the numbered blocks, then create the carousel.
          </DialogDescription>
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
              count={count}
              axis="horizontal"
              layout={layout}
              slideSize={slideSize}
              zoom={zoom}
              onFrameChange={onFrameChange}
            />
          ) : null}

          <div className="space-y-1.5">
            <p className="text-[12px] text-muted-foreground">Crop</p>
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
                <SelectItem value="panorama">Panorama</SelectItem>
                <SelectItem value="collage">Collage</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-[11px] leading-snug text-muted-foreground">
              {layout === "panorama"
                ? "One continuous swipe — drag to choose what stays in each slide."
                : "Grid tiles — drag to choose which part of the photo fills the collage."}
            </p>
          </div>

          <PillSlider
            label="Slides"
            value={count}
            min={2}
            max={10}
            step={1}
            onValueChange={setCount}
          />

          {fileUrl ? (
            <PillSlider
              label="Zoom"
              value={zoom}
              min={1}
              max={3}
              step={0.05}
              onValueChange={setZoom}
            />
          ) : null}

          <div className="space-y-1.5">
            <p className="text-[12px] text-muted-foreground">Ratio</p>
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
              Tiles export at the photo’s full crop resolution for that ratio.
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
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!fileUrl || !frame || working || busy}
            className={cn("rounded-md")}
            onClick={() => void run()}
          >
            {working ? <Loader2 className="size-4 animate-spin" /> : null}
            Create carousel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
