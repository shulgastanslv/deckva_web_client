"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  ResponsiveModal,
  ResponsiveModalDescription,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";
import { useInfinityManager } from "@/context/infinity-canvas";
import type { HistoryListItem } from "@/lib/infinity/history";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

function formatRelative(at: number, locale: string, now: number): string {
  const deltaSec = Math.round((at - now) / 1000);
  try {
    return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
      deltaSec > -60 && deltaSec < 60
        ? deltaSec
        : Math.round(deltaSec / 60) > -60 && Math.round(deltaSec / 60) < 60
          ? Math.round(deltaSec / 60)
          : Math.round(deltaSec / 3600),
      deltaSec > -60 && deltaSec < 60
        ? "second"
        : Math.round(deltaSec / 60) > -60 && Math.round(deltaSec / 60) < 60
          ? "minute"
          : "hour",
    );
  } catch {
    return new Date(at).toLocaleTimeString(locale);
  }
}

export function LocalHistoryDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("infinity.header");
  const locale = useLocale();
  const manager = useInfinityManager();
  const canUndo = useInfinityStore((s) => s.canUndo);
  const canRedo = useInfinityStore((s) => s.canRedo);
  const [entries, setEntries] = useState<HistoryListItem[]>([]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!open) return;
    setNow(Date.now());
    setEntries(manager?.listLocalHistory() ?? []);
  }, [open, manager, canUndo, canRedo]);

  const restore = (index: number) => {
    if (!manager) return;
    if (manager.restoreLocalHistory(index)) {
      setEntries(manager.listLocalHistory());
    }
  };

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      contentClassName="md:max-w-md"
      showCloseButton
    >
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>{t("localHistory")}</ResponsiveModalTitle>
          <ResponsiveModalDescription>
            {t("localHistoryHint")}
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>

        {entries.length === 0 ? (
          <p className="py-6 text-center text-[13px] text-muted-foreground">
            {t("localHistoryEmpty")}
          </p>
        ) : (
          <ul className="max-h-[min(50vh,22rem)] space-y-1 overflow-y-auto">
            {[...entries].reverse().map((entry, revIdx) => {
              const stepFromCurrent = entries.length - 1 - entry.index;
              const label =
                entry.index === 0
                  ? t("localHistoryInitial")
                  : t("localHistoryVersion", {
                      n: entry.index,
                    });
              return (
                <li key={`${entry.index}-${entry.at}`}>
                  <button
                    type="button"
                    disabled={entry.isCurrent}
                    onClick={() => restore(entry.index)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left text-[13px] transition-colors",
                      entry.isCurrent
                        ? "bg-muted/60 text-foreground"
                        : "text-foreground hover:bg-muted/50",
                    )}
                  >
                    <span className="min-w-0 truncate font-normal">
                      {label}
                      {entry.isCurrent ? (
                        <span className="ml-2 text-[11px] text-muted-foreground">
                          {t("localHistoryCurrent")}
                        </span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-[12px] text-muted-foreground">
                      {revIdx === 0 && entry.isCurrent
                        ? t("localHistoryNow")
                        : stepFromCurrent === 0
                          ? t("localHistoryNow")
                          : formatRelative(entry.at, locale, now)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex justify-end">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            {t("localHistoryClose")}
          </Button>
        </div>
    </ResponsiveModal>
  );
}
