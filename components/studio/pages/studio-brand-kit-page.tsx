"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  createBrandKit,
  deleteBrandKit,
  saveBrandKitAsSkill,
  updateBrandKit,
  type BrandKitListItem,
} from "@/actions/brand-kit";
import { queryKeys } from "@/lib/keys";
import {
  useBrandKitsQuery,
  useInvalidateStudioQueries,
} from "@/lib/studio/query-hooks";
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
import {
  brandColorsSchema,
  type BrandColors,
  type BrandFonts,
} from "@/lib/studio/brand-kit-schema";
import { fileToDataUrl } from "@/lib/studio/pending-assets";
import { cn } from "@/lib/utils";

import {
  SECTIONS,
  StudioBrandKitSections,
  type BrandSection,
} from "@/components/studio/pages/studio-brand-kit-sections";

export function StudioBrandKitPage() {
  const t = useTranslations("studio.brandKit");
  const tc = useTranslations("common");
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [section, setSection] = useState<BrandSection>("overview");
  const brandsQuery = useBrandKitsQuery(signedIn);
  const queryClient = useQueryClient();
  const invalidate = useInvalidateStudioQueries();
  const [brands, setBrands] = useState<BrandKitListItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const commitBrands = (
    updater:
      | BrandKitListItem[]
      | ((prev: BrandKitListItem[]) => BrandKitListItem[]),
  ) => {
    const prev =
      queryClient.getQueryData<BrandKitListItem[]>(queryKeys.brandKits.list()) ??
      brands;
    const next = typeof updater === "function" ? updater(prev) : updater;
    queryClient.setQueryData(queryKeys.brandKits.list(), next);
    setBrands(next);
  };
  const loading = brandsQuery.isLoading;
  const [busy, setBusy] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const imageryInputRef = useRef<HTMLInputElement>(null);

  const brand = useMemo(() => {
    if (activeId) {
      return brands.find((row) => row.id === activeId) ?? null;
    }
    return brands[0] ?? null;
  }, [brands, activeId]);
  const hasBrand = Boolean(brand);

  useEffect(() => {
    if (!signedIn) {
      setBrands([]);
      setActiveId(null);
      return;
    }
    if (brandsQuery.isError) {
      toast.error(tc("error"));
      return;
    }
    if (!brandsQuery.data) return;
    setBrands(brandsQuery.data);
    setActiveId((prev) => {
      if (prev && brandsQuery.data.some((row) => row.id === prev)) return prev;
      return brandsQuery.data[0]?.id ?? null;
    });
  }, [brandsQuery.data, brandsQuery.isError, signedIn, tc]);

  const persist = async (
    patch: Parameters<typeof updateBrandKit>[0],
  ): Promise<BrandKitListItem | null> => {
    setBusy(true);
    try {
      const result = await updateBrandKit(patch);
      if (result.success === false) {
        toast.error(result.error);
        return null;
      }
      commitBrands((prev) =>
        prev.map((row) => (row.id === result.brand.id ? result.brand : row)),
      );
      return result.brand;
    } finally {
      setBusy(false);
    }
  };

  const updateColors = (key: keyof BrandColors, value: string, commit = true) => {
    if (!brand) return;
    const colors = { ...brand.colors, [key]: value };
    commitBrands((prev) =>
      prev.map((row) => (row.id === brand.id ? { ...row, colors } : row)),
    );
    if (!commit) return;
    const parsed = brandColorsSchema.safeParse(colors);
    if (!parsed.success) return;
    void persist({ id: brand.id, colors: parsed.data });
  };

  const updateFonts = (key: keyof BrandFonts, value: string, commit = true) => {
    if (!brand) return;
    const fonts = { ...brand.fonts, [key]: value };
    commitBrands((prev) =>
      prev.map((row) => (row.id === brand.id ? { ...row, fonts } : row)),
    );
    if (!commit) return;
    const trimmed = value.trim();
    if (!trimmed) return;
    void persist({ id: brand.id, fonts: { ...brand.fonts, [key]: trimmed } });
  };

  const addBrand = async () => {
    setBusy(true);
    try {
      const result = await createBrandKit({ name: t("defaultBrandName") });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      commitBrands((prev) => [result.brand, ...prev]);
      setActiveId(result.brand.id);
      setSection("overview");
      void invalidate.brandKits();
      toast.success(t("brandAdded"));
    } finally {
      setBusy(false);
    }
  };

  const saveAsSkill = async () => {
    if (!brand) return;
    setBusy(true);
    try {
      const result = await saveBrandKitAsSkill({ id: brand.id });
      if (result.success === false) {
        toast.error(result.error || t("saveSkillFailed"));
        return;
      }
      void invalidate.personalStyles();
      toast.success(t("saveSkillSuccess", { name: result.style.name }));
    } finally {
      setBusy(false);
    }
  };

  const removeBrand = async () => {
    if (!activeId) return;
    setBusy(true);
    try {
      const result = await deleteBrandKit({ id: activeId });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      const next = brands.filter((row) => row.id !== activeId);
      commitBrands(next);
      setActiveId(next[0]?.id ?? null);
      setSection("overview");
      void invalidate.brandKits();
    } finally {
      setBusy(false);
    }
  };

  const addFiles = async (
    files: FileList | null,
    kind: "logos" | "imagery",
  ) => {
    if (!brand || !files?.length) return;
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/") && file.type !== "image/svg+xml") {
        continue;
      }
      urls.push(await fileToDataUrl(file));
    }
    if (urls.length === 0) return;
    const next = [...brand[kind], ...urls].slice(0, 24);
    commitBrands((prev) =>
      prev.map((row) =>
        row.id === brand.id ? { ...row, [kind]: next } : row,
      ),
    );
    await persist({ id: brand.id, [kind]: next });
  };

  const removeMedia = async (kind: "logos" | "imagery", index: number) => {
    if (!brand) return;
    const next = brand[kind].filter((_, i) => i !== index);
    commitBrands((prev) =>
      prev.map((row) =>
        row.id === brand.id ? { ...row, [kind]: next } : row,
      ),
    );
    await persist({ id: brand.id, [kind]: next });
  };

  const renderBrandSelect = (triggerClassName: string) =>
    brands.length > 0 ? (
      <Select
        value={activeId ?? brands[0]?.id}
        onValueChange={(value) => {
          setActiveId(value);
          setSection("overview");
        }}
        disabled={!signedIn || loading || busy}
      >
        <SelectTrigger className={triggerClassName}>
          <SelectValue placeholder={t("selectBrand")} />
        </SelectTrigger>
        <SelectContent className="rounded-2xl">
          {brands.map((row) => (
            <SelectItem key={row.id} value={row.id}>
              {row.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ) : null;

  return (
    <GammaPageShell
      mobileNavLabel={t("sideTitle")}
      mobileBar={
        <div>
          <h1 className={gammaMobileTitle}>{t("sideTitle")}</h1>
          {brands.length > 0 ? (
            <div className={gammaMobileControls}>
              {renderBrandSelect("min-w-0 flex-1")}
              <Select
                value={section}
                onValueChange={(value) => setSection(value as BrandSection)}
                disabled={!hasBrand || busy}
              >
                <SelectTrigger className="w-[9.5rem] shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {SECTIONS.map(({ id, labelKey }) => (
                    <SelectItem key={id} value={id}>
                      {t(labelKey)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}
        </div>
      }
      sidebar={
        <>
          <h1 className={gammaSideTitle}>{t("sideTitle")}</h1>
          <div className="mt-3 space-y-2 px-0.5">
            {renderBrandSelect("w-full")}
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled={!signedIn || loading || busy}
              onClick={() => void addBrand()}
            >
              {t("addBrand")}
            </Button>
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
      <div
        className={cn(
          gammaMainPad,
          !hasBrand && "items-center justify-center",
        )}
      >
        {!signedIn ? (
          <p className="text-[14px] text-muted-foreground">{tc("signIn")}</p>
        ) : loading ? (
          <p className="text-[14px] text-muted-foreground">{tc("loading")}</p>
        ) : !hasBrand ? (
          <StudioEmptyState
            illustration="brand"
            title={t("emptyTitle")}
            description={t("emptyHint")}
            action={
              <Button
                type="button"
                disabled={busy}
                onClick={() => void addBrand()}
              >
                {t("addBrand")}
              </Button>
            }
          />
        ) : brand ? (
          <StudioBrandKitSections
            brand={brand}
            section={section}
            busy={busy}
            persist={persist}
            setBrands={commitBrands}
            updateColors={updateColors}
            updateFonts={updateFonts}
            saveAsSkill={saveAsSkill}
            removeBrand={removeBrand}
            addFiles={addFiles}
            removeMedia={removeMedia}
            logoInputRef={logoInputRef}
            imageryInputRef={imageryInputRef}
          />
        ) : null}
      </div>
    </GammaPageShell>
  );
}
