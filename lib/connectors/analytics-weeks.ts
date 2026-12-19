import type { StepsWeek } from "@/components/steps-chart";
import type { ConnectorSeriesPoint } from "@/lib/connectors/types";

function formatDay(date: string, locale: string, options: Intl.DateTimeFormatOptions) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(locale, options);
}

export function seriesToStepsWeeks(
  series: ConnectorSeriesPoint[],
  locale: string,
  valueKey: "requests" | "errors" = "requests",
): StepsWeek[] {
  const weeks: StepsWeek[] = [];
  for (let i = 0; i < series.length; i += 7) {
    const slice = series.slice(i, i + 7);
    const first = slice[0]?.date;
    const last = slice[slice.length - 1]?.date;
    if (!first || !last) continue;
    weeks.push({
      id: first,
      label:
        first === last
          ? formatDay(first, locale, { day: "numeric", month: "short" })
          : `${formatDay(first, locale, { day: "numeric", month: "short" })} – ${formatDay(last, locale, { day: "numeric", month: "short" })}`,
      days: slice.map((point, idx) => ({
        key: point.date,
        label: formatDay(point.date, locale, { weekday: "short" }),
        title: formatDay(point.date, locale, {
          weekday: "long",
          day: "numeric",
          month: "short",
        }),
        value: point[valueKey],
        today: i + idx === series.length - 1,
      })),
    });
  }
  return weeks;
}

export function averagePositive(
  series: ConnectorSeriesPoint[],
  key: "requests" | "errors" | "latencyMs",
): number {
  const values = series.map((row) => row[key]).filter((value) => value > 0);
  if (values.length === 0) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function activityGoal(series: ConnectorSeriesPoint[]): number {
  const avg = averagePositive(series, "requests");
  return Math.max(1, avg);
}
