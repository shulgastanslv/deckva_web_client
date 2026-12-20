"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { DownloadIcon as Download } from "@/components/icons/download";
import { GroupIcon as Group } from "@/components/icons/group";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { UngroupIcon as Ungroup } from "@/components/icons/ungroup";
import { ColorPicker } from "@/components/ui/color-picker";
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

export function MultiBar({ onExport }: { onExport: () => void }) {
  const t = useTranslations("infinity.toolbar");
  const tc = useTranslations("common");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const grouped = Boolean(manager?.selectionIsGrouped());
  const [fill, setFill] = useState("#d4d4d4");
  const [stroke, setStroke] = useState("#171717");
  const [opacity, setOpacity] = useState(100);

  useEffect(() => {
    if (selectionKind !== "multi") return;
    const obj = manager?.getActiveObjects()[0];
    if (!obj) return;
    setFill(asCssColor(obj.fill, "#d4d4d4"));
    setStroke(asCssColor(obj.stroke, "#171717"));
    setOpacity(Math.round((obj.opacity ?? 1) * 100));
  }, [manager, selectionKind]);

  return (
    <FloatingAboveSelection>
      <div className={shell}>
        <ColorPicker
          compact
          value={fill}
          onChange={(color) => {
            setFill(color);
            manager?.updateActiveSelectionStyle({ fill: color });
          }}
          title={t("fill")}
          className={colorSwatch}
        />
        <ColorPicker
          compact
          value={stroke}
          onChange={(color) => {
            setStroke(color);
            manager?.updateActiveSelectionStyle({
              stroke: color,
              strokeWidth: 2,
            });
          }}
          title={t("stroke")}
          className={colorSwatchStroke}
        />
        <label className={cn(chip, "gap-1.5")}>
          <span className="text-muted-foreground">{t("opacity")}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={opacity}
            aria-label={t("opacity")}
            className="h-1 w-16 accent-foreground"
            onChange={(event) => {
              const next = Number(event.target.value);
              setOpacity(next);
              manager?.updateActiveSelectionStyle({ opacity: next / 100 });
            }}
          />
        </label>
        <span className={divider} aria-hidden />
        <button
          type="button"
          className={cn(chip, "gap-1.5")}
          onClick={() =>
            grouped ? manager?.ungroupSelection() : manager?.groupSelection()
          }
        >
          {grouped ? (
            <Ungroup className={menuIconClass} />
          ) : (
            <Group className={menuIconClass} />
          )}
          <span>{grouped ? tc("ungroup") : tc("group")}</span>
        </button>
        <button
          type="button"
          className={cn(chip, "gap-1.5")}
          aria-label={t("export")}
          onClick={onExport}
        >
          <Download className={menuIconClass} />
          <span>{t("export")}</span>
        </button>
        <button
          type="button"
          className={cn(chipIcon, "text-destructive")}
          aria-label={tc("delete")}
          onClick={() => manager?.deleteSelection()}
        >
          <Trash className={menuIconClass} />
        </button>
      </div>
    </FloatingAboveSelection>
  );
}
