"use client";

import { useLocale, useTranslations } from "next-intl";

import { StepsChart } from "@/components/steps-chart";
import { BrandIcon, type BrandKey } from "@/components/studio/brand-icon";
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  activityGoal,
  averagePositive,
  seriesToStepsWeeks,
} from "@/lib/connectors/analytics-weeks";
import { CONNECTOR_CATALOG } from "@/lib/connectors/catalog";
import type {
  ConnectorAnalytics,
  ConnectorPeriod,
  ConnectorProviderId,
} from "@/lib/connectors/types";
import { cn } from "@/lib/utils";

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-md bg-muted/30 px-3 py-3">
      <p className="text-[12px] text-muted-foreground">{label}</p>
      <p className="mt-1 text-[18px] font-semibold tabular-nums text-foreground">
        {value}
      </p>
      {hint ? (
        <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function sumProviderMetric(
  analytics: ConnectorAnalytics,
  key: "connects" | "imports" | "publishes" | "insights" | "errors",
): number {
  return CONNECTOR_CATALOG.reduce(
    (sum, item) => sum + (analytics.byProvider[item.id]?.[key] ?? 0),
    0,
  );
}

export function ConnectorAnalyticsPanel({
  analytics,
  period,
  onPeriodChange,
  showProviders = true,
}: {
  analytics: ConnectorAnalytics | null;
  period: ConnectorPeriod;
  onPeriodChange: (period: ConnectorPeriod) => void;
  showProviders?: boolean;
}) {
  const t = useTranslations("studio.connectors");
  const locale = useLocale();
  const series = analytics?.series ?? [];
  const requestWeeks = seriesToStepsWeeks(series, locale, "requests");
  const errorWeeks = seriesToStepsWeeks(series, locale, "errors");
  const hasSeries = series.some((row) => row.requests > 0 || row.errors > 0);
  const latency = averagePositive(series, "latencyMs");
  const requestGoal = activityGoal(series);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[16px] font-semibold tracking-tight text-foreground">
            {t("analyticsTitle")}
          </h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {t("analyticsHint")}
          </p>
        </div>
        <Select
          value={period}
          onValueChange={(value) => onPeriodChange(value as ConnectorPeriod)}
        >
          <SelectTrigger className="w-[9.5rem]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem value="7d">{t("period7d")}</SelectItem>
            <SelectItem value="30d">{t("period30d")}</SelectItem>
            <SelectItem value="90d">{t("period90d")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label={t("statConnected")}
          value={String(analytics?.connectedCount ?? 0)}
        />
        <Stat
          label={t("statEvents7d")}
          value={String(analytics?.eventsLast7Days ?? 0)}
        />
        <Stat
          label={t("statEvents30d")}
          value={String(analytics?.eventsLast30Days ?? 0)}
        />
        <Stat
          label={t("chartLatency")}
          value={latency > 0 ? `${latency} ms` : "—"}
          hint={t("latencyHint")}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label={t("metricImports")}
          value={String(analytics ? sumProviderMetric(analytics, "imports") : 0)}
        />
        <Stat
          label={t("metricPublishes")}
          value={String(
            analytics ? sumProviderMetric(analytics, "publishes") : 0,
          )}
        />
        <Stat
          label={t("metricInsights")}
          value={String(
            analytics ? sumProviderMetric(analytics, "insights") : 0,
          )}
        />
        <Stat
          label={t("metricErrors")}
          value={String(analytics ? sumProviderMetric(analytics, "errors") : 0)}
        />
      </div>

      {showProviders ? (
        <section className="space-y-2">
          <h3 className="text-[13px] text-muted-foreground">
            {t("providerBreakdown")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {CONNECTOR_CATALOG.map((item) => {
              const stats = analytics?.byProvider[item.id];
              return (
                <ProviderBlock
                  key={item.id}
                  brand={item.brand as BrandKey}
                  label={t(`items.${item.id}.label`)}
                  statusHint={
                    stats?.lastEventAt
                      ? t("lastEvent", {
                          time: new Date(stats.lastEventAt).toLocaleString(locale),
                        })
                      : t("noProviderEvents")
                  }
                  rows={[
                    [t("metricConnects"), stats?.connects ?? 0],
                    [t("metricImports"), stats?.imports ?? 0],
                    [t("metricPublishes"), stats?.publishes ?? 0],
                    [t("metricInsights"), stats?.insights ?? 0],
                    [t("metricErrors"), stats?.errors ?? 0],
                  ]}
                />
              );
            })}
          </div>
        </section>
      ) : null}

      {!hasSeries ? (
        <StudioEmptyState
          illustration="assets"
          title={t("emptyActivity")}
          description={t("analyticsHint")}
          className="py-10"
        />
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {requestWeeks.length > 0 ? (
            <StepsChart
              key={`requests-${period}-${requestWeeks.at(-1)?.id ?? "none"}`}
              title={t("chartRequests")}
              weeks={requestWeeks}
              goal={requestGoal}
              locales={locale}
              unit={t("chartUnitEvents")}
              perDayLabel={t("chartPerDay")}
              goalLead={t("chartGoalLead")}
              goalTrail={(days) => t("chartGoalTrail", { days })}
              previousWeekLabel={t("chartPrevWeek")}
              nextWeekLabel={t("chartNextWeek")}
              defaultValue={requestWeeks.at(-1)?.id}
            />
          ) : null}
          {errorWeeks.length > 0 ? (
            <StepsChart
              key={`errors-${period}-${errorWeeks.at(-1)?.id ?? "none"}`}
              title={t("chartErrors")}
              weeks={errorWeeks}
              goal={1}
              locales={locale}
              unit={t("chartUnitErrors")}
              perDayLabel={t("chartPerDay")}
              goalLead={t("chartErrorGoalLead")}
              goalTrail={(days) => t("chartGoalTrail", { days })}
              previousWeekLabel={t("chartPrevWeek")}
              nextWeekLabel={t("chartNextWeek")}
              defaultValue={errorWeeks.at(-1)?.id}
            />
          ) : null}
        </div>
      )}

      <section className="space-y-2">
        <h3 className="text-[13px] text-muted-foreground">{t("recentActivity")}</h3>
        {(analytics?.recent.length ?? 0) === 0 ? (
          <p className="text-[13px] text-muted-foreground">{t("emptyActivity")}</p>
        ) : (
          <ul className="divide-y divide-border/40">
            {analytics?.recent.map((event) => (
              <li
                key={event.id}
                className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
              >
                <span className="min-w-0 truncate text-foreground">
                  {t(`events.${event.kind}`)}
                  {event.provider
                    ? ` · ${t(`items.${event.provider as ConnectorProviderId}.label`)}`
                    : ""}
                  {event.label ? ` · ${event.label}` : ""}
                </span>
                <span className="shrink-0 text-muted-foreground">
                  {new Date(event.createdAt).toLocaleString(locale)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function ProviderBlock({
  brand,
  label,
  statusHint,
  rows,
}: {
  brand: BrandKey;
  label: string;
  statusHint: string;
  rows: Array<[string, number]>;
}) {
  return (
    <div className="rounded-md bg-muted/25 p-4 dark:bg-muted/20">
      <div className="flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-md bg-background">
          <BrandIcon brand={brand} className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[14px] text-foreground">{label}</p>
          <p className="truncate text-[12px] text-muted-foreground">{statusHint}</p>
        </div>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
        {rows.map(([name, value]) => (
          <div key={name} className="flex items-baseline justify-between gap-2">
            <dt className="truncate text-[12px] text-muted-foreground">{name}</dt>
            <dd
              className={cn(
                "text-[13px] tabular-nums text-foreground",
                value > 0 ? "font-medium" : "font-normal",
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
