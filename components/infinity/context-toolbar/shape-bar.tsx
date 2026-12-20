"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { FabricObject } from "fabric";
import type { Rect } from "fabric";

import { ApplyAcrossSlidesButton } from "@/components/infinity/apply-across-slides-offer";
import { CornerUpLeftIcon as CornerUpLeft } from "@/components/icons/corner-up-left";
import { DownloadIcon as Download } from "@/components/icons/download";
import { ColorPicker } from "@/components/ui/color-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useInfinityManager } from "@/context/infinity-canvas";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

import { asCssColor } from "./as-css-color";
import {
  chip,
  chipIcon,
  colorSwatch,
  colorSwatchStroke,
  divider,
  menuIconClass,
  shell,
} from "./chrome";
import { FloatingAboveSelection } from "./floating-above-selection";
import { ObjectFxMenu } from "./object-fx-menu";
import { OpacityControl } from "./opacity-control";
import { SizeFields } from "./size-fields";

export function ShapeBar() {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [fill, setFill] = useState("#d4d4d4");
  const [stroke, setStroke] = useState("#171717");
  const [radius, setRadius] = useState(0);
  const [width, setWidth] = useState(100);
  const [height, setHeight] = useState(100);
  const [locked, setLocked] = useState(false);
  const [ratio, setRatio] = useState(1);
  const [isRect, setIsRect] = useState(true);
  const [showSize, setShowSize] = useState(true);

  useEffect(() => {
    if (selectionKind !== "shape" && selectionKind !== "path") return;
    const obj = (manager?.getActiveObjects()[0] as FabricObject | undefined) ?? null;
    if (!obj) return;
    const w = Math.round((obj.width ?? 0) * (obj.scaleX ?? 1));
    const h = Math.round((obj.height ?? 0) * (obj.scaleY ?? 1));
    setWidth(w || 1);
    setHeight(h || 1);
    setRatio((w || 1) / Math.max(1, h || 1));
    setFill(asCssColor(obj.fill, "#d4d4d4"));
    setStroke(asCssColor(obj.stroke, "#171717"));
    setIsRect(obj.type === "rect");
    setShowSize(obj.type !== "line");
    if (obj.type === "rect") {
      const rect = obj as Rect;
      setRadius(Math.round(rect.rx ?? 0));
    }
  }, [manager, selectionKind]);

  const commitSize = (nextW: number, nextH: number) => {
    const w = Math.max(1, Math.round(nextW));
    const h = Math.max(1, Math.round(nextH));
    setWidth(w);
    setHeight(h);
    manager?.updateActiveObjectSize(w, h);
  };

  const commitRadius = (next: number) => {
    const value = Math.max(0, Math.round(next));
    setRadius(value);
    manager?.updateActiveShapeStyle({ rx: value, ry: value });
  };

  return (
    <FloatingAboveSelection>
      <div className={shell}>
        {showSize ? (
          <ColorPicker
            compact
            value={fill}
            onChange={(color) => {
              setFill(color);
              manager?.updateActiveShapeStyle({ fill: color });
            }}
            title={t("fill")}
            className={colorSwatch}
          />
        ) : null}
        <ColorPicker
          compact
          value={stroke}
          onChange={(color) => {
            setStroke(color);
            manager?.updateActiveShapeStyle({
              stroke: color,
              strokeWidth: 2,
            });
          }}
          title={t("stroke")}
          className={colorSwatchStroke}
        />

        {isRect ? (
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className={chipIcon}
                aria-label={t("cornerRadius")}
              >
                <CornerUpLeft className={menuIconClass} />
              </button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="center"
              sideOffset={8}
              className="w-auto rounded-2xl border-0 p-2 shadow-sm"
            >
              <label className={cn(chip, "gap-2")}>
                {t("cornerRadius")}
                <input
                  type="number"
                  min={0}
                  value={radius}
                  onChange={(e) => commitRadius(Number(e.target.value) || 0)}
                  className="w-14 bg-transparent tabular-nums outline-none"
                />
              </label>
            </PopoverContent>
          </Popover>
        ) : null}

        {showSize ? (
          <>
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
          </>
        ) : null}

        <span className={divider} aria-hidden />

        <OpacityControl />

        <span className={divider} aria-hidden />

        <ApplyAcrossSlidesButton
          className={chipIcon}
          iconClassName={menuIconClass}
        />

        <button
          type="button"
          className={chipIcon}
          aria-label={t("export")}
          onClick={() => manager?.exportActiveObject("object.png")}
        >
          <Download className={menuIconClass} />
        </button>

        <ObjectFxMenu />
      </div>
    </FloatingAboveSelection>
  );
}
