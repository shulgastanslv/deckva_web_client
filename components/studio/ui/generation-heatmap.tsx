"use client";

import { useEffect, useMemo, useState } from "react";
import { InfinityIcon } from "@/components/icons/infinity";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { TrendChart } from "@/components/trend-chart";
import type {
  GenerationDayPoint,
  GenerationUsageStats,
} from "@/lib/studio/generations";
import { cn } from "@/lib/utils";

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
  const [zoom, setZoom] = useState<{ start: number; end: number } | null>(null);

  useEffect(() => {
    if (!zoomEnabled) setZoom(null);
  }, [zoomEnabled]);

  const series = useMemo(() => {
    const all = days.map((day) => ({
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
    const startIdx = all.findIndex((point) => point.bucket === points[0]?.bucket);
    if (startIdx > 0) {
      const prevSlice = all.slice(
        Math.max(0, startIdx - points.length),
        startIdx,
      );
      if (prevSlice.length === points.length) {
        previous = prevSlice.map((point) => point.value);
      }
    }

    return { buckets, values, previous, points };
  }, [days, zoom]);

  return (
    <div className={cn("rounded-2xl bg-muted/25 p-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] text-muted-foreground">{t("generationsTitle")}</p>
          <p className="mt-0.5 text-[22px] font-semibold tracking-tight tabular-nums text-foreground">
            {stats.total.toLocaleString(locale)}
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

      {series.buckets.length > 0 ? (
        <div className="mt-4">
          <TrendChart
            buckets={series.buckets}
            values={series.values}
            previous={series.previous}
            interval="day"
            kind="count"
            unit={t("generationUnit")}
            previousLabel={t("previousPeriod")}
            locale={locale}
            onZoom={zoomEnabled ? (range) => setZoom(range) : undefined}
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
            ) : (
              <p className="mt-2 text-[11px] text-muted-foreground">
                {t("chartZoomHint")}
              </p>
            )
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
