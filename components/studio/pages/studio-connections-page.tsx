"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { disconnectConnectorAction } from "@/actions/connectors";
import {
  useConnectorsAnalyticsQuery,
  useConnectorsQuery,
  useInvalidateStudioQueries,
} from "@/lib/studio/query-hooks";
import { studioConnectorPath, UrlParam } from "@/lib/keys";
import { BrandIcon, type BrandKey } from "@/components/studio/brand-icon";
import { ChartColumnIncreasingIcon as Chart } from "@/components/icons/chart-column-increasing";
import { PlugIcon as Plug } from "@/components/icons/plug";
import {
  GammaPageShell,
  gammaMainPad,
  gammaMobileControls,
  gammaMobileTitle,
  gammaSideNav,
  gammaSideNavItem,
  gammaSideTitle,
} from "@/components/studio/ui/gamma-page-shell";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConnectorAnalyticsPanel } from "@/components/studio/pages/connector-analytics-panel";
import { CONNECTOR_CATALOG } from "@/lib/connectors/catalog";
import type {
  ConnectorPeriod,
  ConnectorProviderId,
} from "@/lib/connectors/types";
import { cn } from "@/lib/utils";

type ConnNav = "available" | "analytics";

function mapErrorKey(raw: string | null): string {
  if (!raw) return "oauth_failed";
  if (raw.includes("google_not_configured")) return "google_not_configured";
  if (raw.includes("pinterest_not_configured")) return "pinterest_not_configured";
  if (raw.includes("unknown_provider")) return "unknown_provider";
  return "oauth_failed";
}

export function StudioConnectionsPage() {
  const t = useTranslations("studio.connectors");
  const tc = useTranslations("common");
  const { status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const signedIn = status === "authenticated";
  const [nav, setNav] = useState<ConnNav>("available");
  const [period, setPeriod] = useState<ConnectorPeriod>("30d");
  const [busy, setBusy] = useState<ConnectorProviderId | null>(null);
  const connectorsQuery = useConnectorsQuery(signedIn);
  const connectors = connectorsQuery.data ?? [];
  const hasConnected = connectors.some((row) => row.status === "connected");
  const showAnalytics = signedIn && hasConnected;
  const analyticsQuery = useConnectorsAnalyticsQuery(showAnalytics, period);
  const invalidate = useInvalidateStudioQueries();
  const analytics = analyticsQuery.data ?? null;

  const byId = useMemo(
    () => new Map(connectors.map((row) => [row.id, row])),
    [connectors],
  );

  const reload = async () => {
    await invalidate.connectors();
  };

  useEffect(() => {
    const connectStatus = searchParams.get(UrlParam.status);
    const provider = searchParams.get(UrlParam.provider);
    const error =
      searchParams.get(UrlParam.error) || searchParams.get(UrlParam.detail);
    if (!connectStatus && !error) return;

    if (connectStatus === "connected" && provider) {
      const item = CONNECTOR_CATALOG.find((entry) => entry.id === provider);
      toast.success(t("toastConnected", { name: item?.label ?? provider }));
      void reload();
    } else if (connectStatus === "error" || error) {
      const key = mapErrorKey(error);
      toast.error(
        t.has(`errors.${key}`) ? t(`errors.${key}`) : t("errors.oauth_failed"),
      );
    }

    window.history.replaceState({}, "", "/studio/connections");
  }, [searchParams, t]);

  useEffect(() => {
    if (!showAnalytics && nav === "analytics") setNav("available");
  }, [nav, showAnalytics]);

  const connect = (provider: ConnectorProviderId) => {
    router.push(studioConnectorPath(provider));
  };

  const disconnect = async (provider: ConnectorProviderId) => {
    setBusy(provider);
    const result = await disconnectConnectorAction(provider);
    setBusy(null);
    if (result.success === false) {
      toast.error(result.error);
      return;
    }
    const item = CONNECTOR_CATALOG.find((entry) => entry.id === provider);
    toast.message(t("toastDisconnected", { name: item?.label ?? provider }));
    void reload();
  };

  return (
    <GammaPageShell
      mobileNavLabel={t("sideTitle")}
      mobileBar={
        <div>
          <h1 className={gammaMobileTitle}>{t("sideTitle")}</h1>
          {showAnalytics ? (
            <div className={gammaMobileControls}>
              <Select
                value={nav}
                onValueChange={(value) => setNav(value as ConnNav)}
              >
                <SelectTrigger className="w-full min-w-0 flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="available">{t("available")}</SelectItem>
                  <SelectItem value="analytics">{t("analyticsTitle")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : null}
        </div>
      }
      sidebar={
        <>
          <h1 className={gammaSideTitle}>{t("sideTitle")}</h1>
          <nav className={gammaSideNav}>
            <button
              type="button"
              className={gammaSideNavItem(nav === "available")}
              onClick={() => setNav("available")}
            >
              <Plug className="size-5 shrink-0 stroke-[1.5]" />
              <span className="truncate">{t("available")}</span>
            </button>
            {showAnalytics ? (
              <button
                type="button"
                className={gammaSideNavItem(nav === "analytics")}
                onClick={() => setNav("analytics")}
              >
                <Chart className="size-5 shrink-0 stroke-[1.5]" />
                <span className="truncate">{t("analyticsTitle")}</span>
              </button>
            ) : null}
          </nav>
        </>
      }
    >
      <div className={gammaMainPad}>
        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : showAnalytics && nav === "analytics" ? (
          <ConnectorAnalyticsPanel
            analytics={analytics}
            period={period}
            onPeriodChange={setPeriod}
          />
        ) : (
          <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            {CONNECTOR_CATALOG.map((item) => {
              const row = byId.get(item.id);
              const connected = row?.status === "connected";
              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl bg-muted/25 p-4 dark:bg-muted/20"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-md bg-background">
                      <BrandIcon
                        brand={item.brand as BrandKey}
                        className="size-5"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-[14px] font-normal text-foreground">
                        {t(`items.${item.id}.label`)}
                      </p>
                      <p className="text-[12px] text-muted-foreground">
                        {t(`items.${item.id}.description`)}
                      </p>
                      {row?.displayName ? (
                        <p className="text-[12px] text-muted-foreground">
                          {row.displayName}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                    <p
                      className={cn(
                        "text-[12px]",
                        connected
                          ? "text-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {t(`status.${row?.status ?? "disconnected"}`)}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" variant="secondary" asChild>
                        <Link href={studioConnectorPath(item.id)}>
                          {t("openConnector")}
                        </Link>
                      </Button>
                      {connected ? (
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={busy === item.id}
                          onClick={() => void disconnect(item.id)}
                        >
                          {t("disconnect")}
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          disabled={busy === item.id}
                          onClick={() => connect(item.id)}
                        >
                          {t("connect")}
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </GammaPageShell>
  );
}
