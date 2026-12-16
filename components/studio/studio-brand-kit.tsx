"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon as Check } from "@/components/icons/check";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { TrashIcon as Trash2 } from "@/components/icons/trash";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { ArrowUndoIcon as RotateCcw } from "@/components/icons/arrow-undo";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  applyBrandKitToAllProjects,
  undoBrandKitApplyToProjects,
} from "@/actions/brand-kit";
import { AuthModal } from "@/components/auth";
import { FontSelect } from "@/components/studio/ui/font-select";
import {
  StudioContent,
  StudioContentBody,
  studioPageBodyClass,
  studioPageSubClass,
  studioPageTitleClass,
  studioSectionTitleClass,
} from "@/components/studio/ui/studio-content";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { fileToDataUrl } from "@/lib/image/file-to-data-url";
import {
  PALETTE_SLOTS,
  TEXT_STYLES,
  type PaletteSlot,
  type TextStyleId,
} from "@/lib/infinity/document-meta";
import {
  BRAND_KIT_APPLY_BACKUP_CHANGED,
  BRAND_KIT_STORAGE_KEY,
  brandKitDocument,
  clearBrandKit,
  defaultBrandKit,
  loadBrandKitApplyBackup,
  readBrandKit,
  updateBrandTextStyle,
  writeBrandKit,
  writeBrandKitApplyBackup,
  type BrandKit,
  type BrandKitApplyBackup,
  type BrandKitLogo,
} from "@/lib/studio/brand-kit";
import { invalidateStudioProjects } from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

function Section({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-5 py-8 border-t border-border/40 first:border-0 first:pt-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex-1">
          <h2 className={studioSectionTitleClass}>{title}</h2>
          {description && (
            <p className="mt-1 max-w-xl text-[13px] text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div>{children}</div>
    </section>
  );
}

function ItemCard({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const Component = onClick ? "button" : "div";
  return (
    <Component
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-muted/40 transition-colors border-none shadow-none",
        onClick && "cursor-pointer hover:bg-muted/60",
        className
      )}
    >
      {children}
    </Component>
  );
}

export function StudioBrandKit({
  embedded = false,
  onCleared,
}: {
  /** Inside Assets — no page chrome / outer title. */
  embedded?: boolean;
  /** After Reset Brand Kit — return to the empty Assets landing. */
  onCleared?: () => void;
}) {
  const t = useTranslations("studio.brandKit");
  const { status } = useSession();
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const [kit, setKit] = useState<BrandKit>(() => defaultBrandKit());
  const [ready, setReady] = useState(false);
  const [applyBackup, setApplyBackup] = useState<BrandKitApplyBackup | null>(null);
  const [applying, setApplying] = useState(false);
  const [undoing, setUndoing] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setKit(readBrandKit(window.localStorage.getItem(BRAND_KIT_STORAGE_KEY)));
    setApplyBackup(loadBrandKitApplyBackup());
    setReady(true);

    const onBackupChanged = () => setApplyBackup(loadBrandKitApplyBackup());
    window.addEventListener(BRAND_KIT_APPLY_BACKUP_CHANGED, onBackupChanged);
    return () => {
      window.removeEventListener(BRAND_KIT_APPLY_BACKUP_CHANGED, onBackupChanged);
    };
  }, []);

  const persist = (next: BrandKit) => {
    setKit(next);
    writeBrandKit(next);
  };

  const requireAuth = () => {
    if (status === "authenticated") return true;
    setAuthOpen(true);
    toast.message(t("signInToApply"));
    return false;
  };

  const onApplyAll = async () => {
    if (!requireAuth() || applying || undoing) return;
    setApplying(true);
    try {
      const result = await applyBrandKitToAllProjects(brandKitDocument(kit));
      if (result.success === false) {
        toast.error(result.error || t("applyFailed"));
        return;
      }
      if (result.count === 0) {
        writeBrandKitApplyBackup(null);
        setApplyBackup(null);
        toast.message(t("applyAllEmpty"));
        return;
      }
      const backup: BrandKitApplyBackup = {
        at: new Date().toISOString(),
        items: result.backup,
      };
      writeBrandKitApplyBackup(backup);
      setApplyBackup(backup);
      void invalidateStudioProjects(queryClient);
      toast.success(t("applyAllSuccess", { count: result.count }));
    } catch {
      toast.error(t("applyFailed"));
    } finally {
      setApplying(false);
    }
  };

  const onUndoApply = async () => {
    if (!requireAuth() || applying || undoing || !applyBackup) return;
    setUndoing(true);
    try {
      const result = await undoBrandKitApplyToProjects(applyBackup.items);
      if (result.success === false) {
        toast.error(result.error || t("undoFailed"));
        return;
      }
      writeBrandKitApplyBackup(null);
      setApplyBackup(null);
      void invalidateStudioProjects(queryClient);
      toast.success(t("undoApplySuccess", { count: result.count }));
    } catch {
      toast.error(t("undoFailed"));
    } finally {
      setUndoing(false);
    }
  };

  const setPaletteSlot = (slot: PaletteSlot, hex: string) => {
    persist({
      ...kit,
      palette: { ...kit.palette, [slot]: hex },
    });
  };

  const setTextStyleFont = (id: TextStyleId, fontFamily: string) => {
    persist(updateBrandTextStyle(kit, id, { fontFamily }));
  };

  const addLogos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    const logos: BrandKitLogo[] = [...kit.logos];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      const dataUrl = await fileToDataUrl(file);
      logos.unshift({
        id: `logo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name.replace(/\.[^.]+$/, "") || "Logo",
        dataUrl,
      });
    }
    persist({ ...kit, logos: logos.slice(0, 24) });
  };

  const removeLogo = (id: string) => {
    persist({ ...kit, logos: kit.logos.filter((logo) => logo.id !== id) });
  };

  const openLogoPicker = () => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    logoInputRef.current?.click();
  };

  const resetBrandKit = () => {
    clearBrandKit();
    setKit(defaultBrandKit());
    onCleared?.();
  };

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="ghost"
        className="rounded-md bg-muted/40 px-4 text-[13px] shadow-none hover:bg-muted/60"
        onClick={resetBrandKit}
        disabled={applying || undoing}
      >
        <RotateCcw className="mr-2 size-3.5 opacity-70" />
        {t("reset")}
      </Button>
      <Button
        type="button"
        variant="ghost"
        className="rounded-md bg-muted/40 px-4 text-[13px] shadow-none hover:bg-muted/60"
        onClick={() => void onUndoApply()}
        disabled={!applyBackup || applying || undoing}
      >
        {undoing ? (
          <Loader2 className="mr-2 size-3.5 animate-spin opacity-70" />
        ) : (
          <RotateCcw className="mr-2 size-3.5 opacity-70" />
        )}
        {t("undoApply")}
      </Button>
      <Button
        type="button"
        variant="ghost"
        className="rounded-md bg-muted/40 px-4 text-[13px] shadow-none hover:bg-muted/60"
        onClick={() => void onApplyAll()}
        disabled={applying || undoing}
      >
        {applying ? (
          <Loader2 className="mr-2 size-3.5 animate-spin opacity-70" />
        ) : (
          <Check className="mr-2 size-3.5 opacity-70" />
        )}
        {t("applyAll")}
      </Button>
    </div>
  );

  const body = !ready ? (
    <div className={embedded ? "pt-2" : "pt-6"}>
      <div className="mb-12 h-10 w-48 animate-pulse rounded-md bg-muted/40" />
      <div className="space-y-12">
        <div className="h-32 animate-pulse rounded-2xl bg-muted/40" />
        <div className="h-48 animate-pulse rounded-2xl bg-muted/40" />
      </div>
    </div>
  ) : (
    <div className="flex flex-col">
      <div
        className={cn(
          "mb-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between",
          embedded && "mb-4",
        )}
      >
        {embedded ? (
          <p className="max-w-xl text-[13px] text-muted-foreground">
            {t("subtitle")}
          </p>
        ) : (
          <div>
            <h1 className={studioPageTitleClass}>{t("title")}</h1>
            <p className={studioPageSubClass}>{t("subtitle")}</p>
          </div>
        )}
        {actions}
      </div>

      <div className="flex flex-col">
            {/* Colors Section */}
            <Section 
              title={t("colors")} 
              description={t("colorsHint")}
            >
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
                {PALETTE_SLOTS.map((slot) => (
                  <div key={slot.id} className="flex flex-col gap-2.5">
                    <ItemCard className="aspect-square p-2.5">
                      <div
                        className="size-full rounded-xl transition-transform hover:scale-[1.02]"
                        style={{ backgroundColor: kit.palette[slot.id] }}
                      />
                    </ItemCard>
                    <div className="px-1 flex flex-col gap-1">
                      <span className="text-[13px] font-medium text-foreground">
                        {slot.label}
                      </span>
                      <ColorPicker
                        compact
                        caption={
                          <span className="font-mono text-[12px] uppercase text-muted-foreground">
                            {kit.palette[slot.id]}
                          </span>
                        }
                        value={kit.palette[slot.id]}
                        onChange={(hex) => setPaletteSlot(slot.id, hex)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            {/* Fonts Section */}
            <Section 
              title={t("typography")}
              description={t("typographyHint")}
            >
              <div className="flex flex-col gap-2">
                {TEXT_STYLES.map((style) => (
                  <div 
                    key={style.id} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-muted/20 px-5 py-4 transition-colors hover:bg-muted/40"
                  >
                    <div className="flex flex-col gap-1 sm:w-1/3">
                      <span className="text-[13px] font-medium text-muted-foreground">
                        {style.label}
                      </span>
                      <p
                        className="truncate text-[22px] text-foreground"
                        style={{
                          fontFamily: kit.textStyles[style.id].fontFamily,
                          fontWeight: kit.textStyles[style.id].fontWeight,
                        }}
                      >
                        Ag
                      </p>
                    </div>
                    <div className="sm:w-2/3 max-w-sm">
                      <FontSelect
                        value={kit.textStyles[style.id].fontFamily}
                        onChange={(family) => setTextStyleFont(style.id, family)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            {/* Logos Section */}
            <Section 
              title={t("logos")}
              description={t("logosHint")}
              action={
                <Button
                  type="button"
                  variant="ghost"
 className="rounded-md bg-muted/40 px-4 text-[13px] shadow-none hover:bg-muted/60"
                  onClick={openLogoPicker}
                >
                  <Plus className="mr-2 size-3.5" />
                  {t("uploadLogo")}
                </Button>
              }
            >
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  void addLogos(e.target.files);
                  e.target.value = "";
                }}
              />
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5 mt-2">
                <ItemCard 
                  onClick={openLogoPicker}
                  className="aspect-square text-muted-foreground border border-dashed border-border/60 bg-transparent hover:bg-muted/20 hover:border-border"
                >
                  <div className="flex flex-col items-center gap-2">
                    <Plus className="size-6 opacity-70" />
                    <span className="text-[12px] font-medium">{t("addNew")}</span>
                  </div>
                </ItemCard>

                {kit.logos.map((logo) => (
                  <div key={logo.id} className="group relative flex flex-col gap-2.5">
                    <ItemCard className="aspect-square p-4 bg-muted/20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={logo.dataUrl}
                        alt={logo.name}
                        className="size-full object-contain transition-transform group-hover:scale-95"
                      />
                      <button
                        type="button"
                        title={t("removeLogo")}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeLogo(logo.id);
                        }}
                        className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-md bg-background/80 text-muted-foreground opacity-0 backdrop-blur transition-all hover:text-destructive hover:bg-background shadow-sm group-hover:opacity-100"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </ItemCard>
                    <span className="truncate px-1 text-center text-[12px] font-medium text-muted-foreground">
                      {logo.name}
                    </span>
                  </div>
                ))}
              </div>
            </Section>

      </div>
    </div>
  );

  const auth = (
    <AuthModal
      isOpen={authOpen}
      onOpenChange={(open) => {
        setAuthOpen(open);
      }}
    />
  );

  if (embedded) {
    return (
      <>
        {body}
        {auth}
      </>
    );
  }

  return (
    <StudioContent>
      <StudioContentBody className={studioPageBodyClass}>{body}</StudioContentBody>
      {auth}
    </StudioContent>
  );
}