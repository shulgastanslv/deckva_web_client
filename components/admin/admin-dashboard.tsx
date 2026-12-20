"use client";

import * as React from "react";
import dynamic from "next/dynamic";

import { ErrorState, StatCard, TableSkeleton } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { adminFetch } from "@/lib/admin/client";

const ChartCard = dynamic(
  () => import("@/components/admin/chart-card").then((mod) => mod.ChartCard),
  { ssr: false, loading: () => <TableSkeleton rows={4} /> },
);

type Dashboard = {
  metrics: Record<string, number>;
  series: { day: string; users: number; generations: number; errors: number }[];
  events: { id: string; createdAt: string; action: string; actor: string }[];
  health: { db: boolean; connectorsError: number; failedJobs: number };
};

function formatBytes(value: number) {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export function AdminDashboard() {
  const [period, setPeriod] = React.useState("7d");
  const [data, setData] = React.useState<Dashboard | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(() => {
    setError(null);
    void adminFetch<Dashboard>(`dashboard?period=${period}`)
      .then(setData)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      );
  }, [period]);

  React.useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <TableSkeleton rows={6} />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[20px] tracking-tight">Dashboard</h1>
        <div className="flex gap-2">
          {["7d", "30d", "90d"].map((item) => (
            <Button
              key={item}
              variant={period === item ? "default" : "secondary"}
              onClick={() => setPeriod(item)}
            >
              {item}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Users" value={String(data.metrics.users ?? 0)} />
        <StatCard label="Active 24h" value={String(data.metrics.active ?? 0)} />
        <StatCard label="Generations" value={String(data.metrics.generations ?? 0)} />
        <StatCard label="Errors" value={String(data.metrics.errors ?? 0)} />
        <StatCard label="Storage" value={formatBytes(data.metrics.storageBytes ?? 0)} />
        <StatCard label="Connectors" value={String(data.metrics.connectors ?? 0)} />
        <StatCard label="Sources answered" value={String(data.metrics.acquisitions ?? 0)} />
        <StatCard label="Ratings" value={String(data.metrics.ratings ?? 0)} />
        <StatCard label="Feedback" value={String(data.metrics.feedback ?? 0)} />
        <StatCard label="Trashed canvases" value={String(data.metrics.trashedCanvases ?? 0)} />
        <StatCard label="Trashed chats" value={String(data.metrics.trashedChats ?? 0)} />
        <StatCard label="Trashed objects" value={String(data.metrics.trashedObjects ?? 0)} />
      </div>
      <ChartCard
        title="Activity"
        data={data.series}
        xKey="day"
        series={[
          { key: "users", label: "Users", color: "var(--foreground)" },
          { key: "generations", label: "Generations", color: "var(--muted-foreground)" },
          { key: "errors", label: "Errors", color: "var(--destructive)" },
        ]}
      />
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-md bg-muted/20 p-3">
          <p className="mb-2 text-[13px] text-muted-foreground">Health</p>
          <p className="text-[13px]">Database: {data.health.db ? "ok" : "down"}</p>
          <p className="text-[13px]">Connector errors: {data.health.connectorsError}</p>
          <p className="text-[13px]">Failed jobs: {data.health.failedJobs}</p>
        </div>
        <div className="rounded-md bg-muted/20 p-3">
          <p className="mb-2 text-[13px] text-muted-foreground">Recent events</p>
          {data.events.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">No admin events yet.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {data.events.map((event) => (
                <li key={event.id} className="text-[13px]">
                  {event.action} · {event.actor}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
