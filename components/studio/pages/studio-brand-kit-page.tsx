"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  createBrandKit,
  deleteBrandKit,
  listBrandKits,
  saveBrandKitAsSkill,
  updateBrandKit,
  type BrandKitListItem,
} from "@/actions/brand-kit";
import { CircleIcon as Circle } from "@/components/icons/circle";
import { Grid2x2Icon as Grid2x2 } from "@/components/icons/grid-2x2";
import { ImageIcon as ImageIcon } from "@/components/icons/image";
import { ShieldCheckIcon as ShieldCheck } from "@/components/icons/shield-check";
import { TrashIcon as Trash } from "@/components/icons/trash";
import { TypeIcon as Type } from "@/components/icons/type";
import { UploadIcon as Upload } from "@/components/icons/upload";
import {
  GammaPageShell,
  gammaMainPad,
  gammaMobileControls,
  gammaMobileTitle,
  gammaSideNav,
  gammaSideNavItem,
  gammaSideTitle,
} from "@/components/studio/ui/gamma-page-shell";
import { FontSelect } from "@/components/studio/ui/font-select";
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { controlH } from "@/components/ui/control";
import { Input } from "@/components/ui/input";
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

const COLOR_SLOTS: {
  key: keyof BrandColors;
  labelKey: "colorBg" | "colorText" | "colorAccent" | "colorSurface";
}[] = [
  { key: "bg", labelKey: "colorBg" },
  { key: "text", labelKey: "colorText" },
  { key: "accent", labelKey: "colorAccent" },
  { key: "surface", labelKey: "colorSurface" },
];

const ACCEPT =
  "image/png,image/jpeg,image/jpg,image/webp,image/svg+xml,image/gif";

export function StudioBrandKitPage() {
  const t = useTranslations("studio.brandKit");
  const tc = useTranslations("common");
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [section, setSection] = useState<BrandSection>("overview");
  const [brands, setBrands] = useState<BrandKitListItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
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
    let cancelled = false;
    setLoading(true);
    void (async () => {
      const result = await listBrandKits();
      if (cancelled) return;
      if (result.success === false) {
        toast.error(result.error);
        setLoading(false);
        return;
      }
      setBrands(result.brands);
      setActiveId((prev) => {
        if (prev && result.brands.some((row) => row.id === prev)) return prev;
        return result.brands[0]?.id ?? null;
      });
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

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
      setBrands((prev) =>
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
    setBrands((prev) =>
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
    setBrands((prev) =>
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
      setBrands((prev) => [result.brand, ...prev]);
      setActiveId(result.brand.id);
      setSection("overview");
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
      setBrands(next);
      setActiveId(next[0]?.id ?? null);
      setSection("overview");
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
    setBrands((prev) =>
      prev.map((row) =>
        row.id === brand.id ? { ...row, [kind]: next } : row,
      ),
    );
    await persist({ id: brand.id, [kind]: next });
  };

  const removeMedia = async (kind: "logos" | "imagery", index: number) => {
    if (!brand) return;
    const next = brand[kind].filter((_, i) => i !== index);
    setBrands((prev) =>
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
          <div className="w-full max-w-3xl space-y-6 self-start">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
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
                  {section === "overview"
                    ? t("overviewHint")
                    : section === "colors"
                      ? t("colorsHint")
                      : section === "typography"
                        ? t("typographyHint")
                        : section === "logos"
                          ? t("logosHint")
                          : t("imageryHint")}
                </p>
              </div>
              {section === "overview" ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={() => void saveAsSkill()}
                  >
                    {t("saveAsSkill")}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busy}
                    onClick={() => void removeBrand()}
                  >
                    {t("deleteBrand")}
                  </Button>
                </div>
              ) : null}
            </div>

            {section === "overview" ? (
              <div className="space-y-5">
                <label className="block space-y-1.5">
                  <span className="text-[13px] text-muted-foreground">
                    {t("brandName")}
                  </span>
                  <Input
                    value={brand.name}
                    disabled={busy}
                    onChange={(e) => {
                      const name = e.target.value;
                      setBrands((prev) =>
                        prev.map((row) =>
                          row.id === brand.id ? { ...row, name } : row,
                        ),
                      );
                    }}
                    onBlur={() => {
                      const name = brand.name.trim();
                      if (!name) return;
                      void persist({ id: brand.id, name });
                    }}
                  />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {COLOR_SLOTS.map(({ key, labelKey }) => (
                    <ColorPicker
                      key={key}
                      compact
                      value={brand.colors[key]}
                      disabled={busy}
                      title={t(labelKey)}
                      onChange={(hex) => updateColors(key, hex, false)}
                      onCommit={(hex) => updateColors(key, hex, true)}
                      className="rounded-md bg-muted/30 px-3 py-2.5"
                      caption={
                        <span className="min-w-0">
                          <span className="block text-[13px] text-foreground">
                            {t(labelKey)}
                          </span>
                          <span className="block truncate text-[12px] uppercase text-muted-foreground">
                            {brand.colors[key]}
                          </span>
                        </span>
                      }
                    />
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <FontSelect
                    value={brand.fonts.display}
                    disabled={busy}
                    onChange={(family) => updateFonts("display", family)}
                  />
                  <FontSelect
                    value={brand.fonts.body}
                    disabled={busy}
                    onChange={(family) => updateFonts("body", family)}
                  />
                </div>
                <p className="text-[13px] text-muted-foreground">
                  {brand.logos.length} logos · {brand.imagery.length} images
                </p>
              </div>
            ) : null}

            {section === "colors" ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {COLOR_SLOTS.map(({ key, labelKey }) => (
                  <li key={key}>
                    <ColorPicker
                      label={t(labelKey)}
                      value={brand.colors[key]}
                      disabled={busy}
                      onChange={(hex) => updateColors(key, hex, false)}
                      onCommit={(hex) => updateColors(key, hex, true)}
                    />
                  </li>
                ))}
              </ul>
            ) : null}

            {section === "typography" ? (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <span className="text-[13px] text-muted-foreground">
                    {t("fontDisplay")}
                  </span>
                  <FontSelect
                    value={brand.fonts.display}
                    disabled={busy}
                    onChange={(family) => updateFonts("display", family)}
                  />
                  <p
                    className="pt-1 text-[28px] tracking-tight text-foreground"
                    style={{ fontFamily: brand.fonts.display }}
                  >
                    Aa Bb Cc
                  </p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-[13px] text-muted-foreground">
                    {t("fontBody")}
                  </span>
                  <FontSelect
                    value={brand.fonts.body}
                    disabled={busy}
                    onChange={(family) => updateFonts("body", family)}
                  />
                  <p
                    className="pt-1 text-[15px] text-muted-foreground"
                    style={{ fontFamily: brand.fonts.body }}
                  >
                    The quick brown fox jumps over the lazy dog.
                  </p>
                </div>
              </div>
            ) : null}

            {section === "logos" || section === "imagery" ? (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    className="gap-1.5"
                    disabled={busy}
                    onClick={() =>
                      (section === "logos"
                        ? logoInputRef
                        : imageryInputRef
                      ).current?.click()
                    }
                  >
                    <Upload className="size-5 stroke-[1.5]" />
                    {section === "logos" ? t("uploadLogo") : t("uploadImagery")}
                  </Button>
                  <input
                    ref={section === "logos" ? logoInputRef : imageryInputRef}
                    type="file"
                    accept={ACCEPT}
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      void addFiles(
                        e.target.files,
                        section === "logos" ? "logos" : "imagery",
                      );
                      e.target.value = "";
                    }}
                  />
                </div>
                {(section === "logos" ? brand.logos : brand.imagery).length ===
                0 ? (
                  <StudioEmptyState
                    illustration="brand"
                    title={
                      section === "logos" ? t("logosEmpty") : t("imageryEmpty")
                    }
                    className="py-8"
                  />
                ) : (
                  <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {(section === "logos" ? brand.logos : brand.imagery).map(
                      (src, index) => (
                        <li
                          key={`${section}-${index}`}
                          className="group relative overflow-hidden rounded-md bg-muted/30"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={src}
                            alt=""
                            className="aspect-square w-full object-contain p-2"
                          />
                          <button
                            type="button"
                            aria-label={
                              section === "logos"
                                ? t("removeLogo")
                                : t("removeImage")
                            }
                            disabled={busy}
                            onClick={() =>
                              void removeMedia(
                                section === "logos" ? "logos" : "imagery",
                                index,
                              )
                            }
                            className={cn(
                              controlH,
                              "absolute right-2 top-2 inline-flex items-center justify-center rounded-md bg-background/90 px-2 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100",
                            )}
                          >
                            <Trash className="size-4 stroke-[1.5]" />
                          </button>
                        </li>
                      ),
                    )}
                  </ul>
                )}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </GammaPageShell>
  );
}
