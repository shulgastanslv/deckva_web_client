"use client";

import { useTranslations } from "next-intl";

import { ColorPicker } from "@/components/ui/color-picker";
import { EqualIcon as Equal } from "@/components/icons/equal";
import { useInfinityManager } from "@/context/infinity-canvas";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

import { chip, colorSwatch, divider, shell } from "./chrome";

export function PenBar() {
  const t = useTranslations("infinity.toolbar");
  const brush = useInfinityStore((s) => s.brush);
  const manager = useInfinityManager();

  const setBrush = (partial: { color?: string; width?: number }) => {
    useInfinityStore.getState().setBrush(partial);
    manager?.setBrush(partial);
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-16 z-20 flex justify-center px-3 max-md:bottom-[5.5rem] sm:px-4">
      <div className={shell}>
        <ColorPicker
          compact
          value={brush.color}
          onChange={(color) => setBrush({ color })}
          title={t("brushColor")}
          className={colorSwatch}
        />
        <span className={divider} aria-hidden />
        <label className={cn(chip, "gap-1.5")}>
          <Equal className="size-4 stroke-[1.5] text-muted-foreground" />
          <input
            type="number"
            min={1}
            max={80}
            value={brush.width}
            aria-label={t("brushSize")}
            onChange={(e) => {
              const width = Math.min(
                80,
                Math.max(1, Number(e.target.value) || 1),
              );
              setBrush({ width });
            }}
            className="w-10 bg-transparent text-center tabular-nums outline-none"
          />
          <span className="text-muted-foreground">Px</span>
        </label>
      </div>
    </div>
  );
}
