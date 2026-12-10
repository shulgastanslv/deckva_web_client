"use client";

import { useEffect, useRef, useState } from "react";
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
import { fileToDataUrl } from "@/lib/image/file-to-data-url";
import { sliceImageToDataUrls } from "@/lib/canvas/seamless-split";
import { CANVAS_RATIOS, STUDIO_RATIO_KEYS, type RatioKey } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  busy?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (input: {
    slices: string[];
    aspectRatio: RatioKey;
    slidesCount: number;
  }) => void;
};

export function SeamlessSplitDialog({
  open,
  busy,
  onOpenChange,
  onConfirm,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileUrl, setFileUrl] = useState("");
  const [count, setCount] = useState(5);
  const [axis, setAxis] = useState<"horizontal" | "vertical">("horizontal");
  const [ratio, setRatio] = useState<RatioKey>("4:5");
  const [working, setWorking] = useState(false);

  useEffect(() => {
    if (!open) {
      setFileUrl("");
      setWorking(false);
    }
  }, [open]);

  const run = async () => {
    if (!fileUrl || working || busy) return;
    setWorking(true);
    try {
      const size = CANVAS_RATIOS[ratio];
      const slices = await sliceImageToDataUrls(
        fileUrl,
        count,
        { width: size.width, height: size.height },
        axis,
      );
      onConfirm({ slices, aspectRatio: ratio, slidesCount: slices.length });
    } finally {
      setWorking(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 p-0">
        <DialogHeader className="border-b border-border/40 px-5 py-4 text-left">
          <DialogTitle className="flex items-center gap-2">
            <Images className="size-5 stroke-[1.5]" />
            Seamless photo split
          </DialogTitle>
          <DialogDescription>
            One wide photo becomes a swipe that continues across slides.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 px-5 py-4">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              void fileToDataUrl(file).then(setFileUrl);
            }}
          />
          <Button
            type="button"
            variant="secondary"
            className="w-full rounded-md"
            onClick={() => inputRef.current?.click()}
          >
            {fileUrl ? "Change photo" : "Choose photo"}
          </Button>
          {fileUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={fileUrl}
              alt=""
              className="max-h-36 w-full rounded-md object-cover"
            />
          ) : null}

          <PillSlider
            label="Slides"
            value={count}
            min={2}
            max={20}
            step={1}
            onValueChange={setCount}
          />

          <div className="space-y-3">
            <div className="space-y-1.5">
              <p className="text-[12px] text-muted-foreground">Direction</p>
              <Select
                value={axis}
                onValueChange={(next) => {
                  if (next === "horizontal" || next === "vertical") setAxis(next);
                }}
              >
                <SelectTrigger className="w-full rounded-md">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper" className="w-(--radix-select-trigger-width)">
                  <SelectItem value="horizontal">Left → right</SelectItem>
                  <SelectItem value="vertical">Top → bottom</SelectItem>
                </SelectContent>
              </Select>
            </div>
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
                <SelectContent position="popper" className="w-(--radix-select-trigger-width)">
                  {STUDIO_RATIO_KEYS.map((key) => (
                    <SelectItem key={key} value={key}>
                      {key}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
            disabled={!fileUrl || working || busy}
            className={cn("rounded-md")}
            onClick={() => void run()}
          >
            {working ? <Loader2 className="size-4 animate-spin" /> : null}
            Split into {count}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
