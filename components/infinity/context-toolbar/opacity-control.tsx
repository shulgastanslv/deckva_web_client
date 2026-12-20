"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useInfinityManager } from "@/context/infinity-canvas";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

import { chip, chipIconActive } from "./chrome";

export function OpacityControl() {
  const t = useTranslations("infinity.toolbar");
  const manager = useInfinityManager();
  const selectionKind = useInfinityStore((s) => s.selectionKind);
  const [open, setOpen] = useState(false);
  const [opacity, setOpacity] = useState(100);

  useEffect(() => {
    if (!manager) return;
    const sync = () => {
      const obj = manager.getActiveObjects()[0];
      if (!obj) return;
      setOpacity(Math.round((obj.opacity ?? 1) * 100));
    };
    sync();
    const unsubscribe = manager.onSelection(sync);
    return () => {
      unsubscribe();
    };
  }, [manager, selectionKind]);

  const apply = (next: number) => {
    const value = Math.min(100, Math.max(0, Math.round(next)));
    setOpacity(value);
    manager?.updateActiveSelectionStyle({ opacity: value / 100 });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(chip, "min-w-[3.25rem] justify-center tabular-nums", open && chipIconActive)}
          aria-label={t("opacity")}
          title={t("opacity")}
        >
          {opacity}%
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="center"
        sideOffset={8}
        className="w-56 rounded-2xl border-0 p-2.5 shadow-sm"
      >
        <label className={cn(chip, "w-full gap-2")}>
          <span className="shrink-0 text-muted-foreground">{t("opacity")}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={opacity}
            aria-label={t("opacity")}
            className="h-1 min-w-0 flex-1 accent-foreground"
            onChange={(event) => apply(Number(event.target.value))}
          />
          <input
            type="number"
            min={0}
            max={100}
            value={opacity}
            aria-label={t("opacity")}
            className="w-10 bg-transparent text-right tabular-nums outline-none"
            onChange={(event) => apply(Number(event.target.value) || 0)}
          />
        </label>
      </PopoverContent>
    </Popover>
  );
}
