"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import {
  disconnectConnectorAction,
  getConnectorDetail,
  getConnectorsAnalytics,
} from "@/actions/connectors";
import { BrandIcon, type BrandKey } from "@/components/studio/brand-icon";
import {
  GammaPageShell,
  gammaMainPad,
  gammaMobileTitle,
  gammaSideTitle,
} from "@/components/studio/ui/gamma-page-shell";
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import { StudioPageSkeleton } from "@/components/studio/ui/studio-page-skeleton";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { connectorCatalogItem } from "@/lib/connectors/catalog";
import { isConnectorProviderId } from "@/lib/connectors/map";
import type {
  ConnectorAnalytics,
  ConnectorPeriod,
  ConnectorPublic,
} from "@/lib/connectors/types";
import { studioConnectorPath } from "@/lib/keys";

export function StudioConnectorDetailPage({ provider }: { provider: string }) {
  const t = useTranslations("studio.connectors");
  const tc = useTranslations("common");
  const { status } = useSession();
  const searchParams = useSearchParams();
  const signedIn = status === "authenticated";
  const known = isConnectorProviderId(provider);
  const catalog = known ? connectorCatalogItem(provider) : null;
  const catalogLabel = (id: string) =>
    known ? t(`items.${id}.label`) : id;
  const [connector, setConnector] = useState<ConnectorPublic | null>(null);
  const [analytics, setAnalytics] = useState<ConnectorAnalytics | null>(null);
  const [period, setPeriod] = useState<ConnectorPeriod>("30d");
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const reload = async (nextPeriod = period) => {
    if (!known) return;
    setLoading(true);
    setFailed(false);
    const [detail, series] = await Promise.all([
      getConnectorDetail(provider),
      getConnectorsAnalytics({ period: nextPeriod, provider }),
    ]);
    if (detail.success === false || series.success === false) {
      setFailed(true);
      setLoading(false);
      return;
    }
    setConnector(detail.connector);
    setAnalytics(series.analytics);
    setLoading(false);
  };

  useEffect(() => {
    if (!signedIn || !known) return;
    void reload(period);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn, provider, period]);

  useEffect(() => {
    const connectStatus = searchParams.get("status");
    const detail = searchParams.get("detail") || searchParams.get("error");
    if (connectStatus === "connected") {
      toast.success(t("toastConnected", { name: catalogLabel(provider) }));
    } else if (connectStatus === "error" || detail) {
      toast.error(t("errors.oauth_failed"));
    }
    if (connectStatus || detail) {
      window.history.replaceState({}, "", studioConnectorPath(provider));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider, searchParams]);

  const connected = connector?.status === "connected";

  const reconnect = () => {
    window.location.href = `/api/connectors/${provider}/connect`;
  };

  const disconnect = async () => {
    if (!known) return;
    setBusy(true);
    const result = await disconnectConnectorAction(provider);
    setBusy(false);
    if (result.success === false) {
      toast.error(result.error);
      return;
    }
    toast.message(t("toastDisconnected", { name: catalog?.label ?? provider }));
    void reload();
  };

  return (
    <GammaPageShell
      mobileNavLabel={catalog?.label ?? t("sideTitle")}
      mobileBar={
        <h1 className={gammaMobileTitle}>{catalog?.label ?? t("sideTitle")}</h1>
      }
      sidebar={
        <>
          <h1 className={gammaSideTitle}>{catalog?.label ?? t("sideTitle")}</h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            {known ? t(`items.${provider}.description`) : t("errors.unknown_provider")}
          </p>
          <Button type="button" variant="secondary" className="mt-3 w-full" asChild>
            <Link href="/studio/connections">{tc("back")}</Link>
          </Button>
        </>
      }
    >
      <div className={gammaMainPad}>
        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : !known ? (
          <StudioEmptyState
            title={t("errors.unknown_provider")}
            action={
              <Button asChild variant="secondary">
                <Link href="/studio/connections">{tc("back")}</Link>
              </Button>
            }
          />
        ) : loading ? (
          <StudioPageSkeleton rows={5} />
        ) : failed ? (
          <StudioEmptyState
            title={t("loadFailed")}
            description={tc("somethingWentWrong")}
            action={
              <Button type="button" variant="secondary" onClick={() => void reload()}>
                {tc("tryAgain")}
              </Button>
            }
          />
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex size-11 items-center justify-center rounded-md bg-muted/30">
                  {catalog ? (
                    <BrandIcon brand={catalog.brand as BrandKey} className="size-5" />
                  ) : null}
                </div>
                <div>
                  <h2 className="text-[20px] font-semibold tracking-tight">
                    {t(`items.${provider}.label`)}
                  </h2>
                  <p className="text-[13px] text-muted-foreground">
                    {t(`status.${connector?.status ?? "disconnected"}`)}
                    {connector?.displayName ? ` · ${connector.displayName}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" disabled={busy} onClick={reconnect}>
                  {connected ? t("reconnect") : t("connect")}
                </Button>
                {connected ? (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busy}
                    onClick={() => void disconnect()}
                  >
                    {t("disconnect")}
                  </Button>
                ) : null}
              </div>
            </div>

            <section className="space-y-2">
              <h3 className="text-[13px] text-muted-foreground">{t("scopes")}</h3>
              {(connector?.scopes.length ?? 0) === 0 ? (
                <p className="text-[13px] text-muted-foreground">{t("scopesEmpty")}</p>
              ) : (
                <ul className="flex flex-wrap gap-1.5">
                  {connector?.scopes.map((scope) => (
                    <li
                      key={scope}
                      className="rounded-md bg-muted/40 px-2 py-1 text-[12px] text-foreground"
                    >
                      {scope}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[13px] text-muted-foreground">
                  {t("analyticsTitle")}
                </h3>
                <Select
                  value={period}
                  onValueChange={(value) => setPeriod(value as ConnectorPeriod)}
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
              {(analytics?.series.every((row) => row.requests === 0) ?? true) ? (
                <StudioEmptyState
                  title={t("emptyActivity")}
                  description={t("analyticsHint")}
                  className="py-8"
                />
              ) : (
                <div className="grid gap-3 lg:grid-cols-3">
                  <ChartCard
                    title={t("chartRequests")}
                    data={analytics?.series ?? []}
                    dataKey="requests"
                  />
                  <ChartCard
                    title={t("chartErrors")}
                    data={analytics?.series ?? []}
                    dataKey="errors"
                  />
                  <ChartCard
                    title={t("chartLatency")}
                    data={analytics?.series ?? []}
                    dataKey="latencyMs"
                  />
                </div>
              )}
            </section>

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
                      <span className="min-w-0 truncate">
                        {t(`events.${event.kind}`)}
                        {event.label ? ` · ${event.label}` : ""}
                      </span>
                      <span className="shrink-0 text-muted-foreground">
                        {new Date(event.createdAt).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <p className="sr-only">{studioConnectorPath(provider)}</p>
          </div>
        )}
      </div>
    </GammaPageShell>
  );
}

function ChartCard({
  title,
  data,
  dataKey,
}: {
  title: string;
  data: ConnectorAnalytics["series"];
  dataKey: "requests" | "errors" | "latencyMs";
}) {
  return (
    <div className="rounded-md bg-muted/25 p-3">
      <p className="mb-2 text-[12px] text-muted-foreground">{title}</p>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis dataKey="date" hide />
            <YAxis width={28} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke="var(--foreground)"
              strokeWidth={1.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
