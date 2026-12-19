"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { disconnectConnectorAction } from "@/actions/connectors";
import {
  useConnectorDetailQuery,
  useConnectorsAnalyticsQuery,
  useInvalidateStudioQueries,
} from "@/lib/studio/query-hooks";
import { BrandIcon, type BrandKey } from "@/components/studio/brand-icon";
import { ConnectorAnalyticsPanel } from "@/components/studio/pages/connector-analytics-panel";
import {
  GammaPageShell,
  gammaMainPad,
  gammaMobileTitle,
  gammaSideTitle,
} from "@/components/studio/ui/gamma-page-shell";
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import { StudioPageSkeleton } from "@/components/studio/ui/studio-page-skeleton";
import { Button } from "@/components/ui/button";
import { connectorCatalogItem } from "@/lib/connectors/catalog";
import { isConnectorProviderId } from "@/lib/connectors/map";
import type { ConnectorPeriod } from "@/lib/connectors/types";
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
  const [period, setPeriod] = useState<ConnectorPeriod>("30d");
  const [busy, setBusy] = useState(false);
  const detailQuery = useConnectorDetailQuery(signedIn && known, provider);
  const analyticsQuery = useConnectorsAnalyticsQuery(
    signedIn && known,
    period,
    provider,
  );
  const invalidate = useInvalidateStudioQueries();
  const connector = detailQuery.data?.connector ?? null;
  const analytics = analyticsQuery.data ?? detailQuery.data?.analytics ?? null;
  const loading = detailQuery.isLoading || analyticsQuery.isLoading;
  const failed = detailQuery.isError || analyticsQuery.isError;

  const reload = async (_nextPeriod = period) => {
    await invalidate.connectors();
  };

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

            <ConnectorAnalyticsPanel
              analytics={analytics}
              period={period}
              onPeriodChange={setPeriod}
              showProviders={false}
            />
            <p className="sr-only">{studioConnectorPath(provider)}</p>
          </div>
        )}
      </div>
    </GammaPageShell>
  );
}
