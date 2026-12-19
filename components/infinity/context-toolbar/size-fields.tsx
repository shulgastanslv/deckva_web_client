"use client";

import { useTranslations } from "next-intl";

import { LinkIcon as Link } from "@/components/icons/link";
import { UnlinkIcon as Unlink } from "@/components/icons/unlink";
import { cn } from "@/lib/utils";

import { chip, chipIcon, menuIconClass } from "./chrome";

export function SizeFields({
  width,
  height,
  locked,
  onWidth,
  onHeight,
  onToggleLock,
}: {
  width: number;
  height: number;
  locked: boolean;
  onWidth: (next: number) => void;
  onHeight: (next: number) => void;
  onToggleLock: () => void;
}) {
  const t = useTranslations("infinity.toolbar");
  return (
    <>
      <label className={cn(chip, "gap-1.5")}>
        <span className="text-muted-foreground">W</span>
        <input
          type="number"
          value={width}
          aria-label={t("width")}
          onChange={(e) => onWidth(Number(e.target.value) || 1)}
          className="w-14 bg-transparent tabular-nums text-foreground outline-none"
        />
      </label>
      <label className={cn(chip, "gap-1.5")}>
        <span className="text-muted-foreground">H</span>
        <input
          type="number"
          value={height}
          aria-label={t("height")}
          onChange={(e) => onHeight(Number(e.target.value) || 1)}
          className="w-14 bg-transparent tabular-nums text-foreground outline-none"
        />
      </label>
      <button
        type="button"
        className={chipIcon}
        aria-label={t("lockAspect")}
        aria-pressed={locked}
        onClick={onToggleLock}
      >
        {locked ? (
          <Link className={menuIconClass} />
        ) : (
          <Unlink className={menuIconClass} />
        )}
      </button>
    </>
  );
}
