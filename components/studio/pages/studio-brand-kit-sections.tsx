"use client";

import type { Dispatch, RefObject, SetStateAction } from "react";
import { useTranslations } from "next-intl";

import {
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
import { FontSelect } from "@/components/studio/ui/font-select";
import { StudioEmptyState } from "@/components/studio/ui/studio-empty-state";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { controlH } from "@/components/ui/control";
import { Input } from "@/components/ui/input";
import type { BrandColors, BrandFonts } from "@/lib/studio/brand-kit-schema";
import { cn } from "@/lib/utils";

export type BrandSection =
  | "overview"
  | "colors"
  | "typography"
  | "logos"
  | "imagery";

export const SECTIONS: {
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

export function StudioBrandKitSections({
  brand,
  section,
  busy,
  persist,
  setBrands,
  updateColors,
  updateFonts,
  saveAsSkill,
  removeBrand,
  addFiles,
  removeMedia,
  logoInputRef,
  imageryInputRef,
}: {
  brand: BrandKitListItem;
  section: BrandSection;
  busy: boolean;
  persist: (
    patch: Parameters<typeof updateBrandKit>[0],
  ) => Promise<BrandKitListItem | null>;
  setBrands: Dispatch<SetStateAction<BrandKitListItem[]>>;
  updateColors: (key: keyof BrandColors, value: string, commit?: boolean) => void;
  updateFonts: (key: keyof BrandFonts, value: string, commit?: boolean) => void;
  saveAsSkill: () => Promise<void>;
  removeBrand: () => Promise<void>;
  addFiles: (
    files: FileList | null,
    kind: "logos" | "imagery",
  ) => Promise<void>;
  removeMedia: (kind: "logos" | "imagery", index: number) => Promise<void>;
  logoInputRef: RefObject<HTMLInputElement | null>;
  imageryInputRef: RefObject<HTMLInputElement | null>;
}) {
  const t = useTranslations("studio.brandKit");

  return (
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
  );
}
