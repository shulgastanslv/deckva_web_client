"use client";

import { useEffect, useMemo, useState } from "react";
import { InfinityIcon } from "@/components/icons/infinity";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  sidebarSegmented,
  sidebarSegmentedItem,
  sidebarSegmentedItemActive,
  sidebarSegmentedItemIdle,
} from "@/components/canvas/sidebar/sidebar-ui";
import { TrendChart } from "@/components/trend-chart";
import type {
  GenerationDayPoint,
  GenerationUsageStats,
} from "@/lib/studio/generations";
import { cn } from "@/lib/utils";

type ChartRange = "all" | "month" | "week";

const RANGES: ChartRange[] = ["all", "month", "week"];

/** Brush-zoom fights vertical scroll on phones — keep it desktop-only. */
function useChartZoomEnabled() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return enabled;
}

function parseUtc(dayKey: string) {
  return new Date(`${dayKey}T12:00:00.000Z`);
}

function dayStartMs(dayKey: string) {
  return Date.parse(`${dayKey}T00:00:00.000Z`);
}

function dayLabel(dayKey: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseUtc(dayKey));
}

function monthName(ym: string | null, locale: string) {
  if (!ym) return "—";
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m) return "—";
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, 1)));
}

function streakLabel(n: number, t: ReturnType<typeof useTranslations>) {
  return t("streakDays", { count: n });
}

/** Slice history to the selected preset (UTC calendar). */
function filterDaysByRange(
  days: GenerationDayPoint[],
  range: ChartRange,
): GenerationDayPoint[] {
  if (range === "all" || days.length === 0) return days;

  const last = days[days.length - 1]!;
  const today = last.dayKey;

  if (range === "week") {
    return days.slice(-7);
  }

  // This UTC month through today.
  const monthPrefix = today.slice(0, 7);
  const monthDays = days.filter((day) => day.dayKey.startsWith(monthPrefix));
  return monthDays.length > 0 ? monthDays : days.slice(-1);
}

type Props = {
  days: GenerationDayPoint[];
  stats: GenerationUsageStats;
  remaining: number;
  limit: number;
  unlimited?: boolean;
  className?: string;
};

export function GenerationHeatmap({
  days,
  stats,
  remaining,
  limit,
  unlimited = false,
  className,
}: Props) {
  const t = useTranslations("dialogs.settings");
  const locale = useLocale();
  const zoomEnabled = useChartZoomEnabled();
  const [range, setRange] = useState<ChartRange>("month");
  const [zoom, setZoom] = useState<{ start: number; end: number } | null>(null);

  useEffect(() => {
    if (!zoomEnabled) setZoom(null);
  }, [zoomEnabled]);

  const rangedDays = useMemo(
    () => filterDaysByRange(days, range),
    [days, range],
  );

  const rangeTotal = useMemo(
    () => rangedDays.reduce((sum, day) => sum + day.count, 0),
    [rangedDays],
  );

  const series = useMemo(() => {
    const all = rangedDays.map((day) => ({
      bucket: dayStartMs(day.dayKey),
      value: day.count,
      dayKey: day.dayKey,
    }));

    const visible = zoom
      ? all.filter((point) => point.bucket >= zoom.start && point.bucket <= zoom.end)
      : all;

    const points = visible.length >= 2 ? visible : all;
    const buckets = points.map((point) => point.bucket);
    const values = points.map((point) => point.value);

    let previous: number[] | null = null;
    // Compare against the equal-length slice just before this range in full history.
    const full = days.map((day) => ({
      bucket: dayStartMs(day.dayKey),
      value: day.count,
    }));
    const startIdx = full.findIndex((point) => point.bucket === points[0]?.bucket);
    if (startIdx > 0) {
      const prevSlice = full.slice(
        Math.max(0, startIdx - points.length),
        startIdx,
      );
      if (prevSlice.length === points.length) {
        previous = prevSlice.map((point) => point.value);
      }
    }

    return { buckets, values, previous, points };
  }, [days, rangedDays, zoom]);

  const pickRange = (next: ChartRange) => {
    setRange(next);
    setZoom(null);
  };

  return (
    <div className={cn("rounded-2xl bg-muted/25 p-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] text-muted-foreground">{t("generationsTitle")}</p>
          <p className="mt-0.5 text-[22px] font-semibold tracking-tight tabular-nums text-foreground">
            {rangeTotal.toLocaleString(locale)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[12px] text-muted-foreground">{t("dailyLimit")}</p>
          <p className="mt-0.5 inline-flex items-center justify-end text-[15px] font-medium tabular-nums text-foreground">
            {unlimited ? (
              <InfinityIcon className="size-4" aria-hidden />
            ) : (
              `${remaining}/${limit}`
            )}
          </p>
        </div>
      </div>

      <div
        className={cn(sidebarSegmented, "mt-3 w-full")}
        role="tablist"
        aria-label={t("chartRangeLabel")}
      >
        {RANGES.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={range === id}
            className={cn(
              sidebarSegmentedItem,
              range === id
                ? sidebarSegmentedItemActive
                : sidebarSegmentedItemIdle,
            )}
            onClick={() => pickRange(id)}
          >
            {t(`chartRange.${id}`)}
          </button>
        ))}
      </div>

      {series.buckets.length > 0 ? (
        <div className="mt-4 overflow-hidden">
          <TrendChart
            buckets={series.buckets}
            values={series.values}
            previous={series.previous}
            interval="day"
            kind="count"
            unit={t("generationUnit")}
            previousLabel={t("previousPeriod")}
            locale={locale}
            className="[--plot:148px] @[560px]:[--plot:176px]"
            onZoom={zoomEnabled ? (next) => setZoom(next) : undefined}
            note={(index) => {
              const point = series.points[index];
              if (!point) return null;
              return dayLabel(point.dayKey, locale);
            }}
          />
          {zoomEnabled ? (
            zoom ? (
              <div className="mt-2 flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="rounded-md px-2.5 text-[12px] font-normal text-muted-foreground"
                  onClick={() => setZoom(null)}
                >
                  {t("resetZoom")}
                </Button>
              </div>
            ) : range === "all" ? (
              <p className="mt-2 text-[11px] text-muted-foreground">
                {t("chartZoomHint")}
              </p>
            ) : null
          ) : null}
        </div>
      ) : null}

      <p className="mt-3 text-[11px] text-muted-foreground">{t("resetsHint")}</p>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border/40 pt-3 sm:grid-cols-4">
        <Stat
          label={t("mostActiveMonth")}
          value={monthName(stats.mostActiveMonth, locale)}
        />
        <Stat
          label={t("mostActiveDay")}
          value={
            stats.mostActiveDay
              ? dayLabel(stats.mostActiveDay, locale)
              : "—"
          }
        />
        <Stat
          label={t("longestStreak")}
          value={streakLabel(stats.longestStreak, t)}
        />
        <Stat
          label={t("currentStreak")}
          value={streakLabel(stats.currentStreak, t)}
        />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-[13px] font-medium text-foreground">
        {value}
      </p>
    </div>
  );
}
