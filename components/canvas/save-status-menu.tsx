"use client";

import { useEffect, useId, useState } from "react";
import { CloudIcon as Cloud } from "@/components/icons/cloud";
import { CloudOffIcon as CloudOff } from "@/components/icons/cloud-off";
import { SaveIcon as Save } from "@/components/icons/save";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ChangeHistoryPanel } from "@/components/canvas/change-history-menu";
import { menuIconClass } from "@/components/canvas/sidebar/sidebar-ui";
import { useProject } from "@/hooks/use-project";
import { useCanvasStore } from "@/store/useCanvasStore";
import { cn } from "@/lib/utils";

function formatLastSaved(
  iso: string | null,
  now: number,
  t: ReturnType<typeof useTranslations<"editor.saveStatus">>,
  tc: ReturnType<typeof useTranslations<"common">>,
) {
  if (!iso) return tc("notSavedYet");
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return tc("notSavedYet");
  const delta = Math.max(0, now - then);
  const sec = Math.floor(delta / 1000);
  if (sec < 20) return tc("justNow");
  if (sec < 60) return t("secondsAgo", { n: sec });
  const min = Math.floor(sec / 60);
  if (min < 60) return t("minutesAgo", { n: min });
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return t("hoursAgo", { n: hrs });
  return new Date(iso).toLocaleString();
}

function SaveStatusArt({ dirty, saving }: { dirty: boolean; saving: boolean }) {
  const uid = useId().replace(/:/g, "");
  const status = saving ? "var(--primary)" : dirty ? "var(--muted-foreground)" : "var(--foreground)";

  return (
    <div className="overflow-hidden rounded-md bg-muted/40 text-foreground">
      <svg
        viewBox="0 0 320 128"
        className={cn("h-[112px] w-full", saving && "animate-pulse")}
        aria-hidden
        fill="none"
      >
        <defs>
          <pattern id={`${uid}-dots`} width="16" height="12" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.85" fill="var(--foreground)" opacity="0.06" />
          </pattern>
        </defs>

        <rect x="12" y="10" width="296" height="108" rx="10" fill={`url(#${uid}-dots)`} />

        {/* Back slide — muted ladder only, no stroke */}
        <g opacity="0.7">
          <rect
            x="58"
            y="28"
            width="92"
            height="72"
            rx="8"
            fill="var(--muted)"
            fillOpacity="0.55"
            transform="rotate(-8 104 64)"
          />
          <rect x="72" y="42" width="42" height="5" rx="2.5" fill="var(--foreground)" opacity="0.12" transform="rotate(-8 93 44.5)" />
          <rect x="72" y="52" width="54" height="3.5" rx="1.75" fill="var(--foreground)" opacity="0.08" transform="rotate(-8 99 53.75)" />
          <rect x="72" y="60" width="36" height="3.5" rx="1.75" fill="var(--foreground)" opacity="0.08" transform="rotate(-8 90 61.75)" />
        </g>

        {/* Front slide */}
        <g>
          <rect x="78" y="30" width="100" height="76" rx="9" fill="var(--background)" />
          <rect x="90" y="44" width="48" height="6" rx="3" fill="var(--foreground)" opacity="0.85" />
          <rect x="90" y="56" width="64" height="4" rx="2" fill="var(--foreground)" opacity="0.14" />
          <rect x="90" y="65" width="52" height="4" rx="2" fill="var(--foreground)" opacity="0.1" />
          <rect x="90" y="74" width="40" height="4" rx="2" fill="var(--foreground)" opacity="0.1" />
          <rect x="90" y="86" width="28" height="10" rx="3" fill="var(--muted)" fillOpacity="0.7" />
          <rect x="122" y="86" width="28" height="10" rx="3" fill="var(--primary)" opacity="0.35" />
        </g>

        {/* Sync path */}
        <path
          d="M178 62C198 50 214 46 228 54"
          stroke="var(--muted-foreground)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={saving ? "3.5 3.5" : undefined}
          opacity="0.55"
        />
        <path
          d="M222 48l8 6-7 3.5"
          stroke="var(--muted-foreground)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.65"
        />

        {/* Horizontal cloud — fill only */}
        <g transform="translate(202 40) scale(3.55)">
          <path
            d="M5.87 16.96C3.6 16.96 2 15.26 2 13.09C2 11.08 3.49 9.48 5.4 9.27C5.97 6.33 8.14 4.32 10.92 4.32C14.02 4.32 16.45 6.85 16.45 10V10.15C17.38 10.77 18 11.85 18 13.09C18 15.21 16.34 16.96 14.23 16.96Z"
            fill="var(--background)"
          />
        </g>
        <g transform="translate(237.5 72)">
          <circle r="9" fill={status} />
          {saving ? (
            <path d="M-3 0h6M0-3v6" stroke="var(--background)" strokeWidth="1.7" strokeLinecap="round" />
          ) : dirty ? (
            <path d="M0-4v5M0 4.5v.5" stroke="var(--background)" strokeWidth="1.8" strokeLinecap="round" />
          ) : (
            <path
              d="M-3.8 0.2l2.6 2.6 5-5"
              stroke="var(--background)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </g>
      </svg>
    </div>
  );
}

export function SaveStatusMenu() {
  const { persist, isDirty, isSaving } = useProject();
  const lastSavedAt = useCanvasStore((s) => s.lastSavedAt);
  const [open, setOpen] = useState(false);
  const [tick, setTick] = useState(() => Date.now());
  const t = useTranslations("editor.saveStatus");
  const tc = useTranslations("common");

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => setTick(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, [open]);

  const title = isSaving
    ? tc("saving")
    : isDirty
      ? t("unsaved")
      : t("saved");

  const subtitle = isSaving
    ? t("writingEdits")
    : t("lastSaved", { time: formatLastSaved(lastSavedAt, tick, t, tc) });

  const Icon = isDirty || isSaving ? CloudOff : Cloud;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setTick(Date.now());
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          title={title}
          aria-label={title}
 className={cn(
            "size-9 shrink-0 rounded-md border-none text-muted-foreground shadow-none hover:bg-muted/40 hover:text-foreground",
            "data-[state=open]:bg-muted/40 data-[state=open]:text-foreground",
            isSaving && "animate-pulse text-primary",
            isDirty && !isSaving && "text-muted-foreground",
            !isDirty && !isSaving && "text-foreground",
          )}
        >
          <Icon className={menuIconClass} />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-80 overflow-hidden rounded-2xl p-0"
      >
        <div className="p-3 pb-0">
          <SaveStatusArt dirty={isDirty} saving={isSaving} />
        </div>

        <div className="px-4 py-3.5">
          <p className="text-[15px] font-medium tracking-tight text-foreground">{title}</p>
          <p className="mt-1 text-[13px] font-normal text-muted-foreground">{subtitle}</p>
        </div>

        <ChangeHistoryPanel active={open} onRestored={() => setOpen(false)} />

        <div className="border-t border-border/50 p-3">
          <Button
            type="button"
            disabled={isSaving || !isDirty}
            onClick={() => {
              void persist().then(() => setTick(Date.now()));
            }}
            className="w-full gap-2 rounded-md border-none bg-foreground text-[13px] font-medium text-background shadow-none hover:bg-foreground/90 disabled:opacity-40"
          >
            <Save className={menuIconClass} />
            {isSaving ? tc("saving") : isDirty ? t("saveNow") : t("allSaved")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
