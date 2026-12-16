"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { BrandIcon, type BrandKey } from "@/components/studio/brand-icon";
import { PlugIcon as Plug } from "@/components/icons/plug";
import { ChartColumnIncreasingIcon as Chart } from "@/components/icons/chart-column-increasing";
import {
  GammaPageShell,
  gammaMainPad,
  gammaSideNav,
  gammaSideNavItem,
  gammaSideTitle,
} from "@/components/studio/ui/gamma-page-shell";
import { Button } from "@/components/ui/button";

const CONNECTORS = [
  { id: "google-drive", brand: "googledrive" as BrandKey },
  { id: "pinterest", brand: "pinterest" as BrandKey },
] as const;

type ConnNav = "available" | "analytics";

export function StudioConnectionsPage() {
  const t = useTranslations("studio.connectors");
  const tc = useTranslations("common");
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [nav, setNav] = useState<ConnNav>("available");

  return (
    <GammaPageShell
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
        <div className="min-w-0 space-y-1">
          <h2 className="text-[22px] font-semibold tracking-tight text-foreground">
            {nav === "available" ? t("available") : t("analyticsTitle")}
          </h2>
          <p className="text-[13px] text-muted-foreground">
            {nav === "available" ? t("availableHint") : t("analyticsHint")}
          </p>
        </div>

        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : nav === "analytics" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-20 text-center">
            <p className="text-[15px] text-foreground">{t("emptyActivity")}</p>
            <p className="max-w-sm text-[13px] text-muted-foreground">
              {t("availableHint")}
            </p>
          </div>
        ) : (
          <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            {CONNECTORS.map(({ id, brand }) => (
              <li
                key={id}
                className="flex flex-col gap-4 rounded-2xl bg-muted/25 p-4 dark:bg-muted/20"
              >
                <div className="flex items-start gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-md bg-background">
                    <BrandIcon brand={brand} className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-[14px] font-normal text-foreground">
                      {t(`items.${id}.label`)}
                    </p>
                    <p className="text-[12px] text-muted-foreground">
                      {t(`items.${id}.description`)}
                    </p>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[12px] text-muted-foreground">
                    {t("status.disconnected")} · {t("comingSoon")}
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => toast.message(t("comingSoon"))}
                  >
                    {t("connect")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </GammaPageShell>
  );
}
