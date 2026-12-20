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
import { OpacityControl } from "./opacity-control";

export function MultiBar({ onExport }: { onExport: () => void }) {
  const t = useTranslations("infinity.toolbar");
  const tc = useTranslations("common");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const grouped = Boolean(manager?.selectionIsGrouped());
  const [fill, setFill] = useState("#d4d4d4");
  const [stroke, setStroke] = useState("#171717");

  useEffect(() => {
    if (selectionKind !== "multi") return;
    const obj = manager?.getActiveObjects()[0];
    if (!obj) return;
    setFill(asCssColor(obj.fill, "#d4d4d4"));
    setStroke(asCssColor(obj.stroke, "#171717"));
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
        <OpacityControl />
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
