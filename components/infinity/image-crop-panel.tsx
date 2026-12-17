"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { CropIcon as Crop } from "@/components/icons/crop";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { LinkIcon as Link } from "@/components/icons/link";
import { UnlinkIcon as Unlink } from "@/components/icons/unlink";
import { Button } from "@/components/ui/button";
import {
  ResponsiveModal,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";
import { controlH } from "@/components/ui/control";
import { cropImage, type CropArea } from "@/components/media/image-crop";
import { cn } from "@/lib/utils";

type CropPreset = {
  id: string;
  label: string;
  /** width / height */
  ratio: number;
};

type CropGroup = {
  id: string;
  label: string;
  presets: CropPreset[];
};

const CROP_GROUPS: CropGroup[] = [
  {
    id: "general",
    label: "General",
    presets: [
      { id: "1-1", label: "1:1", ratio: 1 },
      { id: "3-4", label: "3:4", ratio: 3 / 4 },
      { id: "2-3", label: "2:3", ratio: 2 / 3 },
      { id: "9-16", label: "9:16", ratio: 9 / 16 },
      { id: "4-3", label: "4:3", ratio: 4 / 3 },
      { id: "3-2", label: "3:2", ratio: 3 / 2 },
      { id: "16-9", label: "16:9", ratio: 16 / 9 },
    ],
  },
  {
    id: "instagram",
    label: "Instagram",
    presets: [
      { id: "ig-square", label: "1:1", ratio: 1 },
      { id: "ig-portrait", label: "4:5", ratio: 4 / 5 },
      { id: "ig-story", label: "9:16", ratio: 9 / 16 },
      { id: "ig-landscape", label: "1.91:1", ratio: 1.91 },
    ],
  },
  {
    id: "facebook",
    label: "Facebook",
    presets: [
      { id: "fb-post", label: "1.91:1", ratio: 1.91 },
      { id: "fb-story", label: "9:16", ratio: 9 / 16 },
      { id: "fb-square", label: "1:1", ratio: 1 },
    ],
  },
  {
    id: "tiktok",
    label: "TikTok",
    presets: [
      { id: "tt-vertical", label: "9:16", ratio: 9 / 16 },
      { id: "tt-square", label: "1:1", ratio: 1 },
    ],
  },
  {
    id: "youtube",
    label: "YouTube",
    presets: [
      { id: "yt-thumb", label: "16:9", ratio: 16 / 9 },
      { id: "yt-short", label: "9:16", ratio: 9 / 16 },
    ],
  },
];

function RatioGlyph({ ratio }: { ratio: number }) {
  const w = ratio >= 1 ? 16 : Math.max(8, Math.round(16 * ratio));
  const h = ratio >= 1 ? Math.max(8, Math.round(16 / ratio)) : 16;
  return (
    <span
      aria-hidden
      className="inline-flex size-5 shrink-0 items-center justify-center rounded-[3px] bg-muted/50"
    >
      <span
        className="rounded-[2px] border border-muted-foreground/40"
        style={{ width: w, height: h }}
      />
    </span>
  );
}

function centerCropArea(
  imgW: number,
  imgH: number,
  ratio: number,
): CropArea {
  let width: number;
  let height: number;
  if (imgW / imgH > ratio) {
    height = imgH;
    width = imgH * ratio;
  } else {
    width = imgW;
    height = imgW / ratio;
  }
  const x = (imgW - width) / 2;
  const y = (imgH - height) / 2;
  return {
    x,
    y,
    width,
    height,
    rotation: 0,
    centerX: x + width / 2,
    centerY: y + height / 2,
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

export function ImageCropPanel({
  open,
  onOpenChange,
  sourceUrl,
  initialWidth,
  initialHeight,
  onApply,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceUrl: string | null;
  initialWidth: number;
  initialHeight: number;
  onApply: (result: {
    dataUrl: string;
    width: number;
    height: number;
  }) => Promise<void> | void;
}) {
  const t = useTranslations("infinity.toolbar");
  const tc = useTranslations("common");
  const [width, setWidth] = useState(initialWidth);
  const [height, setHeight] = useState(initialHeight);
  const [locked, setLocked] = useState(true);
  const [ratio, setRatio] = useState(
    initialWidth / Math.max(1, initialHeight),
  );
  const [presetId, setPresetId] = useState<string | null>(null);
  const [openGroup, setOpenGroup] = useState("general");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setWidth(initialWidth);
    setHeight(initialHeight);
    setRatio(initialWidth / Math.max(1, initialHeight));
    setLocked(true);
    setPresetId(null);
    setOpenGroup("general");
  }, [open, initialWidth, initialHeight]);

  const groups = useMemo(
    () =>
      CROP_GROUPS.map((group) => ({
        ...group,
        label:
          group.id === "general" ? t("cropPresetGeneral") : group.label,
      })),
    [t],
  );

  const applyPreset = (preset: CropPreset) => {
    setPresetId(preset.id);
    setLocked(true);
    setRatio(preset.ratio);
    const nextH = Math.max(1, Math.round(width / preset.ratio));
    setHeight(nextH);
  };

  const commitWidth = (next: number) => {
    const w = Math.max(1, Math.round(next));
    setWidth(w);
    setPresetId(null);
    if (locked) setHeight(Math.max(1, Math.round(w / ratio)));
  };

  const commitHeight = (next: number) => {
    const h = Math.max(1, Math.round(next));
    setHeight(h);
    setPresetId(null);
    if (locked) setWidth(Math.max(1, Math.round(h * ratio)));
  };

  const finish = async () => {
    if (!sourceUrl || busy) return;
    setBusy(true);
    try {
      const img = await loadImage(sourceUrl);
      const area = centerCropArea(
        img.naturalWidth || img.width,
        img.naturalHeight || img.height,
        width / Math.max(1, height),
      );
      const blob = await cropImage(img, area, {
        type: "image/png",
        maxSize: Math.max(width, height),
      });
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("encode failed"));
        reader.readAsDataURL(blob);
      });
      await onApply({ dataUrl, width, height });
      onOpenChange(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      contentClassName="flex max-h-[min(92dvh,36rem)] w-full flex-col gap-0 overflow-hidden border-border/50 p-0 shadow-none md:max-w-[22rem]"
    >
        <ResponsiveModalHeader className="shrink-0 px-4 pt-4 pb-2">
          <ResponsiveModalTitle className="flex items-center gap-2 text-[15px] font-semibold">
            <Crop className="size-4 stroke-[1.5]" />
            {t("crop")}
          </ResponsiveModalTitle>
        </ResponsiveModalHeader>

        <div className="flex shrink-0 items-center gap-2 px-4 pb-3">
          <label
            className={cn(
              controlH,
              "flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-muted/40 px-2.5",
            )}
          >
            <span className="text-[12px] text-muted-foreground">W</span>
            <input
              type="number"
              value={width}
              aria-label={t("width")}
              onChange={(e) => commitWidth(Number(e.target.value) || 1)}
              className="min-w-0 flex-1 bg-transparent tabular-nums outline-none"
            />
          </label>
          <button
            type="button"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/40 hover:text-foreground"
            aria-label={t("lockAspect")}
            aria-pressed={locked}
            onClick={() => {
              setLocked((v) => {
                if (!v) setRatio(width / Math.max(1, height));
                return !v;
              });
            }}
          >
            {locked ? (
              <Link className="size-4 stroke-[1.5]" />
            ) : (
              <Unlink className="size-4 stroke-[1.5]" />
            )}
          </button>
          <label
            className={cn(
              controlH,
              "flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-muted/40 px-2.5",
            )}
          >
            <span className="text-[12px] text-muted-foreground">H</span>
            <input
              type="number"
              value={height}
              aria-label={t("height")}
              onChange={(e) => commitHeight(Number(e.target.value) || 1)}
              className="min-w-0 flex-1 bg-transparent tabular-nums outline-none"
            />
          </label>
        </div>

        <p className="shrink-0 px-4 pb-1.5 text-[12px] font-normal text-muted-foreground">
          {t("cropPreset")}
        </p>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {groups.map((group) => {
            const expanded = openGroup === group.id;
            return (
              <div key={group.id} className="mb-0.5">
                <button
                  type="button"
                  className="flex h-9 w-full items-center gap-2 rounded-md px-2 text-[13px] font-normal text-foreground hover:bg-muted/40"
                  onClick={() =>
                    setOpenGroup((prev) =>
                      prev === group.id ? "" : group.id,
                    )
                  }
                >
                  {expanded ? (
                    <ChevronDown className="size-3.5 stroke-[1.5] text-muted-foreground" />
                  ) : (
                    <ChevronRight className="size-3.5 stroke-[1.5] text-muted-foreground" />
                  )}
                  {group.label}
                </button>
                {expanded ? (
                  <ul className="pb-1">
                    {group.presets.map((preset) => (
                      <li key={preset.id}>
                        <button
                          type="button"
                          className={cn(
                            "flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-[13px] font-normal transition-colors",
                            presetId === preset.id
                              ? "bg-muted/50 text-foreground"
                              : "text-foreground hover:bg-muted/40",
                          )}
                          onClick={() => applyPreset(preset)}
                        >
                          <RatioGlyph ratio={preset.ratio} />
                          {preset.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="flex shrink-0 gap-2 border-t border-border/40 px-4 py-3">
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            {tc("cancel")}
          </Button>
          <Button
            type="button"
            className="flex-1"
            disabled={busy || !sourceUrl}
            onClick={() => void finish()}
          >
            {tc("done")}
          </Button>
        </div>
    </ResponsiveModal>
  );
}
