"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  disconnectConnectorAction,
  getConnectorsAnalytics,
  listConnectors,
} from "@/actions/connectors";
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
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CONNECTOR_CATALOG } from "@/lib/connectors/catalog";
import type {
  ConnectorAnalytics,
  ConnectorProviderId,
  ConnectorPublic,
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
  const signedIn = status === "authenticated";
  const [nav, setNav] = useState<ConnNav>("available");
  const [busy, setBusy] = useState<ConnectorProviderId | null>(null);
  const [connectors, setConnectors] = useState<ConnectorPublic[]>([]);
  const [analytics, setAnalytics] = useState<ConnectorAnalytics | null>(null);

  const byId = useMemo(
    () => new Map(connectors.map((row) => [row.id, row])),
    [connectors],
  );

  const reload = async () => {
    const [listRes, analyticsRes] = await Promise.all([
      listConnectors(),
      getConnectorsAnalytics(),
    ]);
    if (listRes.success) setConnectors(listRes.connectors);
    if (analyticsRes.success) setAnalytics(analyticsRes.analytics);
  };

  useEffect(() => {
    if (!signedIn) return;
    void reload();
  }, [signedIn]);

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

  const connect = (provider: ConnectorProviderId) => {
    window.location.href = studioConnectorPath(provider);
  };

  const disconnect = async (provider: ConnectorProviderId) => {
    setBusy(provider);
    const result = await disconnectConnectorAction(provider);
    setBusy(null);
    if (result.success === false) {
      toast.error(result.error);
      return;
    }
    setConnectors(result.connectors);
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
            <button
              type="button"
              className={gammaSideNavItem(nav === "analytics")}
              onClick={() => setNav("analytics")}
            >
              <Chart className="size-5 shrink-0 stroke-[1.5]" />
              <span className="truncate">{t("analyticsTitle")}</span>
            </button>
          </nav>
        </>
      }
    >
      <div className={gammaMainPad}>
        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : nav === "analytics" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
            </div>
            {(analytics?.recent.length ?? 0) === 0 ? (
              <StudioEmptyState
                illustration="assets"
                title={t("emptyActivity")}
                description={t("availableHint")}
                className="py-12"
              />
            ) : (
              <ul className="divide-y divide-border/40">
                {analytics?.recent.map((event) => (
                  <li
                    key={event.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
                  >
                    <span className="min-w-0 truncate text-foreground">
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
          </div>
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted/30 px-3 py-3">
      <p className="text-[12px] text-muted-foreground">{label}</p>
      <p className="mt-1 text-[18px] font-semibold tabular-nums text-foreground">
        {value}
      </p>
    </div>
  );
}
