"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { CircleIcon as Circle } from "@/components/icons/circle";
import { Grid2x2Icon as Grid2x2 } from "@/components/icons/grid-2x2";
import { ImageIcon as ImageIcon } from "@/components/icons/image";
import { ShieldCheckIcon as ShieldCheck } from "@/components/icons/shield-check";
import { TypeIcon as Type } from "@/components/icons/type";
import {
  GammaPageShell,
  gammaMainPad,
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
import { cn } from "@/lib/utils";

type BrandSection =
  | "overview"
  | "colors"
  | "typography"
  | "logos"
  | "imagery";

const SECTIONS: {
  id: BrandSection;
  icon: typeof Grid2x2;
  labelKey:
    | "navOverview"
    | "navColors"
    | "navTypography"
    | "navLogos"
    | "navImagery";
}[] = [
  { id: "overview", icon: Grid2x2, labelKey: "navOverview" },
  { id: "colors", icon: Circle, labelKey: "navColors" },
  { id: "typography", icon: Type, labelKey: "navTypography" },
  { id: "logos", icon: ShieldCheck, labelKey: "navLogos" },
  { id: "imagery", icon: ImageIcon, labelKey: "navImagery" },
];

export function StudioBrandKitPage() {
  const t = useTranslations("studio.brandKit");
  const tc = useTranslations("common");
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [section, setSection] = useState<BrandSection>("overview");
  const [brandId, setBrandId] = useState<string>("none");
  const hasBrand = brandId !== "none";

  return (
    <GammaPageShell
      sidebar={
        <>
          <h1 className={gammaSideTitle}>{t("sideTitle")}</h1>
          <div className="mt-3 px-0.5">
            <Select
              value={brandId}
              onValueChange={setBrandId}
              disabled={!signedIn}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("selectBrand")} />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                <SelectItem value="none">{t("selectBrand")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <nav className={gammaSideNav}>
            {SECTIONS.map(({ id, icon: Icon, labelKey }) => {
              const disabled = id !== "overview" && !hasBrand;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={disabled}
                  className={gammaSideNavItem(section === id, disabled)}
                  onClick={() => setSection(id)}
                >
                  <Icon className="size-5 shrink-0 stroke-[1.5]" />
                  <span className="truncate">{t(labelKey)}</span>
                </button>
              );
            })}
          </nav>
        </>
      }
    >
      <div className={cn(gammaMainPad, "items-center justify-center")}>
        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : !hasBrand ? (
          <div className="flex max-w-md flex-col items-center gap-4 py-10 text-center">
            <div
              className="relative h-44 w-64 overflow-hidden rounded-2xl bg-gradient-to-b from-sky-200/80 via-sky-100/60 to-muted/40 dark:from-sky-900/40 dark:via-sky-950/30 dark:to-muted/20"
              aria-hidden
            >
              <div className="absolute inset-x-10 bottom-6 top-10 rounded-md bg-background shadow-sm" />
              <div className="absolute inset-x-[4.25rem] bottom-3 h-3 rounded-sm bg-muted-foreground/25" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[22px] font-semibold tracking-tight text-foreground">
                {t("emptyTitle")}
              </h2>
              <p className="text-[13px] text-muted-foreground">
                {t("emptyHint")}
              </p>
            </div>
            <Button
              type="button"
              onClick={() => toast.message(t("addBrandSoon"))}
            >
              {t("addBrand")}
            </Button>
          </div>
        ) : (
          <div className="w-full max-w-3xl space-y-3 self-start">
            <h2 className="text-[22px] font-semibold tracking-tight text-foreground">
              {t(
                section === "overview"
                  ? "navOverview"
                  : section === "colors"
                    ? "navColors"
                    : section === "typography"
                      ? "navTypography"
                      : section === "logos"
                        ? "navLogos"
                        : "navImagery",
              )}
            </h2>
            <p className="text-[13px] text-muted-foreground">
              {t("sectionSoon")}
            </p>
          </div>
        )}
      </div>
    </GammaPageShell>
  );
}
