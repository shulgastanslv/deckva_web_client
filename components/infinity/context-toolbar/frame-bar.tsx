"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { FabricObject } from "fabric";
import { toast } from "sonner";

import { ApplyAcrossSlidesButton } from "@/components/infinity/apply-across-slides-offer";
import { CircleIcon as Circle } from "@/components/icons/circle";
import { DownloadIcon as Download } from "@/components/icons/download";
import { ImageIcon as ImageIcon } from "@/components/icons/image";
import { ImageOffIcon as ImageOff } from "@/components/icons/image-off";
import { ColorPicker } from "@/components/ui/color-picker";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useInfinityManager } from "@/context/infinity-canvas";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

import { asCssColor } from "./as-css-color";
import { ChipSelect } from "./chip-select";
import {
  chip,
  chipIcon,
  chipIconActive,
  colorSwatch,
  colorSwatchStroke,
  divider,
  FRAME_PRESETS,
  menuIconClass,
  segmentBtn,
  segmentBtnActive,
  segmentTrack,
  shell,
} from "./chrome";
import { FloatingAboveSelection } from "./floating-above-selection";
import { ObjectFxMenu } from "./object-fx-menu";
import { OpacityControl } from "./opacity-control";
import { SizeFields } from "./size-fields";

export function FrameBar({ onExport }: { onExport: () => void }) {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const [layout, setLayout] = useState<"auto" | "freeform">("freeform");
  const [fill, setFill] = useState("#ffffff");
  const [stroke, setStroke] = useState("#e5e5e5");
  const [noFill, setNoFill] = useState(false);
  const [hasBgImage, setHasBgImage] = useState(false);
  const [bgBusy, setBgBusy] = useState(false);
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1350);
  const [locked, setLocked] = useState(true);
  const [ratio, setRatio] = useState(1080 / 1350);
  const [presetLabel, setPresetLabel] = useState(t("custom"));

  useEffect(() => {
    if (selectionKind !== "frame") return;
    const obj = (manager?.getActiveObjects()[0] as
      | (FabricObject & {
          infinityFrameBgSrc?: string;
          infinityFrameBgColor?: string;
        })
      | undefined) ?? null;
    if (!obj) return;
    const w = Math.round((obj.width ?? 0) * (obj.scaleX ?? 1));
    const h = Math.round((obj.height ?? 0) * (obj.scaleY ?? 1));
    setWidth(w || 1080);
    setHeight(h || 1350);
    setRatio((w || 1080) / (h || 1350));
    const match = FRAME_PRESETS.find((p) => p.w === w && p.h === h);
    setPresetLabel(match ? match.label : t("custom"));
    const bgSrc =
      typeof obj.infinityFrameBgSrc === "string" ? obj.infinityFrameBgSrc : "";
    setHasBgImage(Boolean(bgSrc.trim()));
    const solid =
      typeof obj.infinityFrameBgColor === "string" && obj.infinityFrameBgColor
        ? obj.infinityFrameBgColor
        : typeof obj.fill === "string"
          ? obj.fill
          : "";
    const transparent = solid === "transparent" || solid === "";
    setNoFill(transparent && !bgSrc.trim());
    setFill(asCssColor(solid, "#ffffff"));
    setStroke(asCssColor(obj.stroke, "#e5e5e5"));
  }, [manager, selectionKind, t]);

  const commitSize = (nextW: number, nextH: number) => {
    const w = Math.max(1, Math.round(nextW));
    const h = Math.max(1, Math.round(nextH));
    setWidth(w);
    setHeight(h);
    const match = FRAME_PRESETS.find((p) => p.w === w && p.h === h);
    setPresetLabel(match ? match.label : t("custom"));
    manager?.updateActiveFrameSize(w, h);
  };

  const applyFill = (color: string) => {
    setFill(color);
    setNoFill(false);
    setHasBgImage(false);
    manager?.updateActiveFrameStyle({
      fill: color,
      stroke,
      strokeWidth: 1,
    });
  };

  const applyStroke = (color: string) => {
    setStroke(color);
    manager?.updateActiveFrameStyle({
      stroke: color,
      strokeWidth: 1,
    });
  };

  const toggleNoFill = () => {
    const next = !noFill;
    setNoFill(next);
    setHasBgImage(false);
    manager?.updateActiveFrameStyle({
      fill: next ? "transparent" : fill,
      stroke: next ? stroke || "#171717" : stroke,
      strokeWidth: 1,
    });
  };

  const onBgFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !manager) return;
    if (!file.type.startsWith("image/")) return;
    setBgBusy(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("read failed"));
        };
        reader.onerror = () => reject(reader.error ?? new Error("read failed"));
        reader.readAsDataURL(file);
      });
      const ok = await manager.setActiveFrameBackgroundImage(dataUrl);
      if (ok) {
        setHasBgImage(true);
        setNoFill(false);
      }
    } catch {
      toast.error(t("frameBgImageFailed"));
    } finally {
      setBgBusy(false);
      if (bgInputRef.current) bgInputRef.current.value = "";
    }
  };

  const clearBgImage = () => {
    void manager?.setActiveFrameBackgroundImage(null).then((ok) => {
      if (ok) setHasBgImage(false);
    });
  };

  return (
    <FloatingAboveSelection>
      <div className={shell}>
        <input
          ref={bgInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void onBgFile(e.target.files)}
        />
        <ColorPicker
          compact
          value={fill}
          onChange={applyFill}
          title={t("fill")}
          className={colorSwatch}
        />
        <button
          type="button"
          aria-label={t("frameBgImage")}
          aria-pressed={hasBgImage}
          disabled={bgBusy}
          onClick={() => bgInputRef.current?.click()}
          className={cn(chipIcon, hasBgImage && chipIconActive)}
          title={t("frameBgImage")}
        >
          <ImageIcon className={menuIconClass} />
        </button>
        {hasBgImage ? (
          <button
            type="button"
            aria-label={t("frameBgImageClear")}
            onClick={clearBgImage}
            className={chipIcon}
            title={t("frameBgImageClear")}
          >
            <ImageOff className={menuIconClass} />
          </button>
        ) : null}
        <ColorPicker
          compact
          value={stroke}
          onChange={applyStroke}
          title={t("stroke")}
          className={colorSwatchStroke}
        />
        <button
          type="button"
          aria-label={t("frameStroke")}
          aria-pressed={noFill}
          onClick={toggleNoFill}
          className={cn(chipIcon, noFill && chipIconActive)}
          title={t("frameStroke")}
        >
          <Circle className={menuIconClass} />
        </button>

        <span className={divider} aria-hidden />

        <span className="px-1 text-[13px] text-muted-foreground">
          {t("layout")}
        </span>
        <div className={segmentTrack}>
          <button
            type="button"
            className={cn(segmentBtn, layout === "auto" && segmentBtnActive)}
            onClick={() => setLayout("auto")}
          >
            {t("layoutAuto")}
          </button>
          <button
            type="button"
            className={cn(
              segmentBtn,
              layout === "freeform" && segmentBtnActive,
            )}
            onClick={() => setLayout("freeform")}
          >
            {t("layoutFreeform")}
          </button>
        </div>

        <span className={divider} aria-hidden />

        <ChipSelect
          label={
            <>
              <span>{presetLabel}</span>
            </>
          }
        >
          {FRAME_PRESETS.map((preset) => (
            <DropdownMenuItem
              key={preset.id}
              className="cursor-pointer rounded-md px-2.5 py-2.5 text-[13px] font-normal"
              onSelect={() => {
                setLocked(true);
                setRatio(preset.w / preset.h);
                commitSize(preset.w, preset.h);
              }}
            >
              {preset.label}
            </DropdownMenuItem>
          ))}
        </ChipSelect>

        <span className={divider} aria-hidden />

        <SizeFields
          width={width}
          height={height}
          locked={locked}
          onWidth={(next) => {
            if (locked) commitSize(next, next / ratio);
            else commitSize(next, height);
          }}
          onHeight={(next) => {
            if (locked) commitSize(next * ratio, next);
            else commitSize(width, next);
          }}
          onToggleLock={() => {
            setLocked((v) => !v);
            setRatio(width / Math.max(1, height));
          }}
        />

        <span className={divider} aria-hidden />

        <OpacityControl />

        <span className={divider} aria-hidden />

        <ApplyAcrossSlidesButton
          className={chipIcon}
          iconClassName={menuIconClass}
        />

        <button
          type="button"
          className={cn(chip, "gap-1.5")}
          aria-label={t("export")}
          onClick={onExport}
        >
          <Download className={menuIconClass} />
          <span>{t("export")}</span>
        </button>

        <ObjectFxMenu />
      </div>
    </FloatingAboveSelection>
  );
}
