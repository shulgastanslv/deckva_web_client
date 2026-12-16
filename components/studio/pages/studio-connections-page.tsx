"use client";

import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { BrandIcon, type BrandKey } from "@/components/studio/brand-icon";
import {
  StudioPageFrame,
  studioPageHeader,
  studioPageSubtitle,
  studioPageTitle,
} from "@/components/studio/ui/page-ui";
import { Button } from "@/components/ui/button";

const CONNECTORS = [
  { id: "google-drive", brand: "googledrive" as BrandKey },
  { id: "pinterest", brand: "pinterest" as BrandKey },
] as const;

export function StudioConnectionsPage() {
  const t = useTranslations("studio.connectors");
  const tn = useTranslations("studio.nav");
  const tc = useTranslations("common");
  const { status } = useSession();
  const signedIn = status === "authenticated";

  return (
    <StudioPageFrame>
      <div className={studioPageHeader}>
        <div className="min-w-0 space-y-1">
          <h1 className={studioPageTitle}>{tn("connectors")}</h1>
          <p className={studioPageSubtitle}>{t("subtitle")}</p>
        </div>
      </div>

      {!signedIn ? (
        <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
      ) : (
        <div className="w-full">
          <div className="mb-3 space-y-0.5">
            <h2 className="text-[15px] font-normal text-foreground">
              {t("available")}
            </h2>
            <p className="text-[12px] text-muted-foreground">
              {t("availableHint")}
            </p>
          </div>

          <ul className="divide-y divide-border/40">
            {CONNECTORS.map(({ id, brand }) => (
              <li
                key={id}
                className="flex flex-wrap items-center gap-3 px-1 py-3.5"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted/40">
                  <BrandIcon brand={brand} className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-normal text-foreground">
                    {t(`items.${id}.label`)}
                  </p>
                  <p className="text-[12px] text-muted-foreground">
                    {t(`items.${id}.description`)}
                  </p>
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    {t("status.disconnected")} · {t("comingSoon")}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => toast.message(t("comingSoon"))}
                >
                  {t("connect")}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </StudioPageFrame>
  );
}
