"use client";

import { useTranslations } from "next-intl";

import { DownloadIcon as Download } from "@/components/icons/download";
import { GroupIcon as Group } from "@/components/icons/group";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { UngroupIcon as Ungroup } from "@/components/icons/ungroup";
import { useInfinityManager } from "@/context/infinity-canvas";
import { cn } from "@/lib/utils";

import {
  chip,
  chipIcon,
  menuIconClass,
  shell,
} from "./chrome";
import { FloatingAboveSelection } from "./floating-above-selection";

export function MultiBar({ onExport }: { onExport: () => void }) {
  const t = useTranslations("infinity.toolbar");
  const tc = useTranslations("common");
  const manager = useInfinityManager();
  const grouped = Boolean(manager?.selectionIsGrouped());

  return (
    <FloatingAboveSelection>
      <div className={shell}>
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
