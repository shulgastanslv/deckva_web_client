"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { useTranslations } from "next-intl";

import { DeckvaBrandBanner } from "@/components/studio/assets/deckva-brand-banner";
import { StudioAssetsBrowser } from "@/components/studio/assets/studio-assets-browser";
import { StudioBrandKit } from "@/components/studio/studio-brand-kit";
import {
  StudioContent,
  StudioContentBody,
  studioPageBodyClass,
  studioPageTitleClass,
} from "@/components/studio/ui/studio-content";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BRAND_KIT_STORAGE_KEY,
  defaultBrandKit,
  writeBrandKit,
} from "@/lib/studio/brand-kit";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export const ASSET_TABS = [
  "brand-kit",
  "uploaded",
  "system",
  "google",
] as const;

export type AssetTab = (typeof ASSET_TABS)[number];

function isAssetTab(value: string | null): value is AssetTab {
  return ASSET_TABS.includes(value as AssetTab);
}

function AssetsEmptyState({
  banner,
  title,
  body,
  cta,
  onCreate,
}: {
  banner?: boolean;
  title: string;
  body: string;
  cta: string;
  onCreate: () => void;
}) {
  return (
    <div className="flex min-h-[min(28rem,60vh)] flex-col items-center justify-center px-4 py-12 text-center">
      {banner ? <DeckvaBrandBanner /> : null}
      <h2 className="mt-8 text-[1.35rem] font-medium tracking-tight text-foreground sm:text-[1.5rem]">
        {title}
      </h2>
      <p className="mt-2 max-w-md text-[14px] leading-snug text-muted-foreground">
        {body}
      </p>
      <Button
        type="button"
        className="mt-6 rounded-md px-4 text-[13px]"
        onClick={onCreate}
      >
        {cta}
      </Button>
    </div>
  );
}

function CreateBar({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-border/60 bg-transparent px-4 py-3.5 text-[13px] font-normal text-muted-foreground transition-colors",
        "hover:border-border hover:bg-muted/30 hover:text-foreground",
      )}
    >
      <Plus className="size-4 stroke-[1.5]" />
      {label}
    </button>
  );
}

export function StudioAssets() {
  const t = useTranslations("studio.assets");
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const tab: AssetTab = isAssetTab(tabParam) ? tabParam : "brand-kit";

  const [brandKitOpen, setBrandKitOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setBrandKitOpen(Boolean(localStorage.getItem(BRAND_KIT_STORAGE_KEY)));
    } catch {
      setBrandKitOpen(false);
    }
    setReady(true);
  }, []);

  const setTab = (next: string) => {
    if (!isAssetTab(next)) return;
    const url = new URL(window.location.href);
    if (next === "brand-kit") url.searchParams.delete("tab");
    else url.searchParams.set("tab", next);
    router.replace(`${url.pathname}${url.search}`, { scroll: false });
  };

  const openBrandKit = () => {
    writeBrandKit(defaultBrandKit());
    setBrandKitOpen(true);
    trackEvent("studio_assets_create", { tab: "brand-kit" });
  };

  const clearBrandKitView = () => {
    setBrandKitOpen(false);
    setTab("brand-kit");
    trackEvent("studio_assets_reset", { tab: "brand-kit" });
  };

  return (
    <StudioContent>
      <StudioContentBody className={studioPageBodyClass}>
        <h1 className={studioPageTitleClass}>{t("title")}</h1>

        <Tabs value={tab} onValueChange={setTab} className="mt-5 gap-5">
          <TabsList
            variant="line"
            className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-none p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {ASSET_TABS.map((id) => (
              <TabsTrigger
                key={id}
                value={id}
                className="flex-none rounded-md px-3 data-active:bg-transparent"
              >
                {t(`tabs.${id === "brand-kit" ? "brandKit" : id}`)}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="brand-kit" className="mt-1 outline-none">
            {!ready ? (
              <div className="h-64 animate-pulse rounded-md bg-muted/30" />
            ) : brandKitOpen ? (
              <StudioBrandKit embedded onCleared={clearBrandKitView} />
            ) : (
              <div className="flex flex-col gap-6">
                <CreateBar label={t("createBrandKit")} onClick={openBrandKit} />
                <AssetsEmptyState
                  banner
                  title={t("brandKitEmptyTitle")}
                  body={t("brandKitEmptyBody")}
                  cta={t("createBrandKit")}
                  onCreate={openBrandKit}
                />
              </div>
            )}
          </TabsContent>

          <TabsContent value="uploaded" className="mt-1 outline-none">
            <StudioAssetsBrowser source="uploaded" />
          </TabsContent>

          <TabsContent value="system" className="mt-1 outline-none">
            <StudioAssetsBrowser source="system" />
          </TabsContent>

          <TabsContent value="google" className="mt-1 outline-none">
            <StudioAssetsBrowser source="google" />
          </TabsContent>
        </Tabs>
      </StudioContentBody>
    </StudioContent>
  );
}
