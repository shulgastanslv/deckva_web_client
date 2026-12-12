"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { StudioAssetsBrowser } from "@/components/studio/assets/studio-assets-browser";
import { StudioBrandKit } from "@/components/studio/studio-brand-kit";
import {
  StudioContent,
  StudioContentBody,
  studioPageBodyClass,
  studioPageTitleClass,
} from "@/components/studio/ui/studio-content";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BRAND_KIT_STORAGE_KEY,
  defaultBrandKit,
  writeBrandKit,
} from "@/lib/studio/brand-kit";
import { trackEvent } from "@/lib/analytics";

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
              <div className="flex min-h-[min(20rem,50vh)] items-center justify-center px-4 py-16">
                <button
                  type="button"
                  onClick={openBrandKit}
                  className="text-[15px] font-normal text-muted-foreground transition-colors hover:text-foreground"
                >
                  {t("createBrandKit")}
                </button>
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
