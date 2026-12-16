"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";

import {
  getAdminGenerationAnalytics,
  type AnalyticsBreakdownRow,
  type AnalyticsDayPoint,
  type AnalyticsEventRow,
  type AnalyticsModelRow,
  type AnalyticsOverview,
  type AnalyticsUserRow,
} from "@/actions/admin-analytics";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AnalyticsPayload = {
  overview: AnalyticsOverview;
  days: AnalyticsDayPoint[];
  topUsers: AnalyticsUserRow[];
  models: AnalyticsModelRow[];
  byUseCase: AnalyticsBreakdownRow[];
  byAttribution: AnalyticsBreakdownRow[];
  byOrgSize: AnalyticsBreakdownRow[];
  byLanguage: AnalyticsBreakdownRow[];
  byAspect: AnalyticsBreakdownRow[];
  bySlides: AnalyticsBreakdownRow[];
  events: AnalyticsEventRow[];
};

function pct(value: number) {
  return `${Math.round(value * 100)}%`;
}

function formatDuration(ms: number | null) {
  if (ms == null || !Number.isFinite(ms)) return "—";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  const sec = ms / 1000;
  if (sec < 60) return `${sec.toFixed(1)} s`;
  return `${(sec / 60).toFixed(1)} min`;
}

function formatWhen(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-md bg-muted/40 px-3.5 py-3">
      <p className="text-[12px] text-muted-foreground">{label}</p>
      <p className="mt-1 text-[22px] font-semibold tracking-tight text-foreground">
        {value}
      </p>
      {hint ? (
        <p className="mt-0.5 text-[12px] text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-[16px] font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {hint ? (
          <p className="mt-0.5 text-[13px] text-muted-foreground">{hint}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function BreakdownList({
  rows,
  empty = "No data yet",
}: {
  rows: AnalyticsBreakdownRow[];
  empty?: string;
}) {
  if (rows.length === 0) {
    return <p className="text-[13px] text-muted-foreground">{empty}</p>;
  }
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <ul className="flex flex-col gap-2">
      {rows.map((row) => (
        <li key={row.key} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="truncate text-foreground">{row.key}</span>
            <span className="shrink-0 tabular-nums text-muted-foreground">
              {row.count}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-md bg-muted/50">
            <div
              className="h-full rounded-md bg-foreground/70"
              style={{ width: `${(row.count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function DayChart({ days }: { days: AnalyticsDayPoint[] }) {
  const max = Math.max(...days.map((d) => d.count), 1);
  return (
    <div className="flex h-36 items-end gap-1 overflow-x-auto pb-1">
      {days.map((day) => (
        <div
          key={day.dayKey}
          className="group flex min-w-[10px] flex-1 flex-col items-center justify-end gap-1"
          title={`${day.dayKey}: ${day.count} gens · ${day.users} users`}
        >
          <div
            className={cn(
              "w-full max-w-4 rounded-sm bg-foreground/70 transition-colors group-hover:bg-foreground",
              day.count === 0 && "bg-muted/60",
            )}
            style={{ height: `${Math.max(4, (day.count / max) * 100)}%` }}
          />
        </div>
      ))}
    </div>
  );
}

export function AdminAnalytics() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [daysBack, setDaysBack] = useState(30);

  const reload = useCallback(async (range = daysBack) => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await getAdminGenerationAnalytics({
        daysBack: range,
        eventsLimit: 50,
      });
      if (res.success === false) {
        setMessage(res.error);
        setData(null);
        return;
      }
      setData({
        overview: res.overview,
        days: res.days,
        topUsers: res.topUsers,
        models: res.models,
        byUseCase: res.byUseCase,
        byAttribution: res.byAttribution,
        byOrgSize: res.byOrgSize,
        byLanguage: res.byLanguage,
        byAspect: res.byAspect,
        bySlides: res.bySlides,
        events: res.events,
      });
    } finally {
      setLoading(false);
    }
  }, [daysBack]);

  useEffect(() => {
    void reload(daysBack);
  }, [daysBack, reload]);

  const modelRows = useMemo<AnalyticsBreakdownRow[]>(
    () =>
      (data?.models ?? []).map((m) => ({
        key: `${m.modelId} · ${pct(m.share)}`,
        count: m.count,
      })),
    [data?.models],
  );

  if (loading && !data) {
    return (
      <div className="flex items-center gap-2 py-10 text-[13px] text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading analytics…
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-10 text-[13px] text-muted-foreground">
        {message ?? "Couldn't load analytics."}
      </div>
    );
  }

  const { overview } = data;

  return (
    <div className="flex flex-col gap-8 pt-4 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold tracking-tight text-foreground">
            Generation analytics
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Who generates, what they generate, and how much — down to each event.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[7, 30, 90].map((range) => (
            <Button
              key={range}
              type="button"
              size="sm"
              variant={daysBack === range ? "default" : "ghost"}
              className="rounded-md px-3 text-[13px] font-normal"
              onClick={() => setDaysBack(range)}
            >
              {range}d
            </Button>
          ))}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="rounded-md px-3 text-[13px] font-normal"
            disabled={loading}
            onClick={() => void reload(daysBack)}
          >
            {loading ? <Loader2 className="size-3.5 animate-spin" /> : "Refresh"}
          </Button>
        </div>
      </div>

      {message ? (
        <p className="text-[13px] text-destructive">{message}</p>
      ) : null}

      <Section title="How much" hint="Volume across the selected window (UTC days).">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Today" value={overview.today} hint={`${overview.activeUsersToday} users`} />
          <StatCard label="7 days" value={overview.week} hint={`${overview.activeUsersWeek} users`} />
          <StatCard label="30 days" value={overview.month} />
          <StatCard label="Window total" value={overview.total} />
          <StatCard label="Success rate" value={pct(overview.successRate)} />
          <StatCard label="Refunded" value={overview.refunded} />
          <StatCard label="Failed" value={overview.failed} />
          <StatCard
            label="Avg duration"
            value={formatDuration(overview.avgDurationMs)}
            hint={
              overview.avgSlides != null
                ? `Avg ${overview.avgSlides.toFixed(1)} slides`
                : undefined
            }
          />
        </div>
        <div className="rounded-md bg-muted/30 p-3.5">
          <p className="mb-3 text-[12px] text-muted-foreground">
            Daily successful generations · last {daysBack} days
          </p>
          <DayChart days={data.days} />
        </div>
      </Section>

      <Section title="Who" hint="Top generators in this window, with onboarding profile.">
        {data.topUsers.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">No generations yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-md bg-muted/30">
            <table className="w-full min-w-[720px] text-left text-[13px]">
              <thead className="text-[12px] text-muted-foreground">
                <tr className="border-b border-border/40">
                  <th className="px-3.5 py-2.5 font-normal">User</th>
                  <th className="px-3.5 py-2.5 font-normal">Use</th>
                  <th className="px-3.5 py-2.5 font-normal">Source</th>
                  <th className="px-3.5 py-2.5 font-normal">Org</th>
                  <th className="px-3.5 py-2.5 font-normal tabular-nums">Today</th>
                  <th className="px-3.5 py-2.5 font-normal tabular-nums">Week</th>
                  <th className="px-3.5 py-2.5 font-normal tabular-nums">Total</th>
                  <th className="px-3.5 py-2.5 font-normal">Last</th>
                </tr>
              </thead>
              <tbody>
                {data.topUsers.map((user) => (
                  <tr
                    key={user.userId}
                    className="border-b border-border/30 last:border-0"
                  >
                    <td className="px-3.5 py-2.5">
                      <div className="font-medium text-foreground">
                        {user.name || "—"}
                      </div>
                      <div className="text-[12px] text-muted-foreground">
                        {user.email}
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">
                      {user.useCase ?? "—"}
                    </td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">
                      {user.attribution ?? "—"}
                    </td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">
                      {user.orgSize ?? "—"}
                    </td>
                    <td className="px-3.5 py-2.5 tabular-nums">{user.today}</td>
                    <td className="px-3.5 py-2.5 tabular-nums">{user.week}</td>
                    <td className="px-3.5 py-2.5 tabular-nums font-medium">
                      {user.total}
                    </td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">
                      {user.lastAt ? formatWhen(user.lastAt) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section title="What" hint="Models, formats, languages, and onboarding segments.">
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-md bg-muted/30 p-3.5">
            <h3 className="mb-3 text-[13px] font-medium text-foreground">Models</h3>
            <BreakdownList rows={modelRows} />
          </div>
          <div className="rounded-md bg-muted/30 p-3.5">
            <h3 className="mb-3 text-[13px] font-medium text-foreground">
              Aspect ratios
            </h3>
            <BreakdownList rows={data.byAspect} />
          </div>
          <div className="rounded-md bg-muted/30 p-3.5">
            <h3 className="mb-3 text-[13px] font-medium text-foreground">
              Languages
            </h3>
            <BreakdownList rows={data.byLanguage} />
          </div>
          <div className="rounded-md bg-muted/30 p-3.5">
            <h3 className="mb-3 text-[13px] font-medium text-foreground">
              Slide counts
            </h3>
            <BreakdownList rows={data.bySlides} />
          </div>
          <div className="rounded-md bg-muted/30 p-3.5">
            <h3 className="mb-3 text-[13px] font-medium text-foreground">
              Use case → gens
            </h3>
            <BreakdownList rows={data.byUseCase} />
          </div>
          <div className="rounded-md bg-muted/30 p-3.5">
            <h3 className="mb-3 text-[13px] font-medium text-foreground">
              Attribution → gens
            </h3>
            <BreakdownList rows={data.byAttribution} />
          </div>
          <div className="rounded-md bg-muted/30 p-3.5 lg:col-span-2 xl:col-span-1">
            <h3 className="mb-3 text-[13px] font-medium text-foreground">
              Org size → gens
            </h3>
            <BreakdownList rows={data.byOrgSize} />
          </div>
        </div>
      </Section>

      <Section
        title="Event log"
        hint="Latest generation attempts with status, topic, model, and duration."
      >
        {data.events.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">No events yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-md bg-muted/30">
            <table className="w-full min-w-[960px] text-left text-[13px]">
              <thead className="text-[12px] text-muted-foreground">
                <tr className="border-b border-border/40">
                  <th className="px-3.5 py-2.5 font-normal">When</th>
                  <th className="px-3.5 py-2.5 font-normal">User</th>
                  <th className="px-3.5 py-2.5 font-normal">Status</th>
                  <th className="px-3.5 py-2.5 font-normal">Model</th>
                  <th className="px-3.5 py-2.5 font-normal">Topic</th>
                  <th className="px-3.5 py-2.5 font-normal">Format</th>
                  <th className="px-3.5 py-2.5 font-normal">Duration</th>
                </tr>
              </thead>
              <tbody>
                {data.events.map((event: AnalyticsEventRow) => (
                  <tr
                    key={event.id}
                    className="border-b border-border/30 last:border-0 align-top"
                  >
                    <td className="px-3.5 py-2.5 whitespace-nowrap text-muted-foreground">
                      {formatWhen(event.createdAt)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <div className="font-medium text-foreground">
                        {event.userName || "—"}
                      </div>
                      <div className="text-[12px] text-muted-foreground">
                        {event.userEmail}
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span
                        className={cn(
                          "rounded-md px-2 py-0.5 text-[12px]",
                          event.status === "SUCCESS" &&
                            "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                          event.status === "REFUNDED" &&
                            "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                          event.status === "FAILED" &&
                            "bg-destructive/15 text-destructive",
                        )}
                      >
                        {event.status}
                      </span>
                      {event.error ? (
                        <p className="mt-1 max-w-[14rem] text-[11px] text-muted-foreground">
                          {event.error}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">
                      {event.modelId ?? "—"}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <p className="max-w-[18rem] truncate text-foreground">
                        {event.topic || "—"}
                      </p>
                      {event.projectId ? (
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {event.projectId.slice(0, 10)}…
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">
                      {[
                        event.slidesCount != null
                          ? `${event.slidesCount} slides`
                          : null,
                        event.aspectRatio,
                        event.language,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap text-muted-foreground">
                      {formatDuration(event.durationMs)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}
