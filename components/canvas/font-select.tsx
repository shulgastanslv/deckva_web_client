"use client";

import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronsUpDownIcon as ChevronsUpDown } from "@/components/icons/chevrons-up-down";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { SearchIcon as Search } from "@/components/icons/search";
import { cn } from "@/lib/utils";
import { controlField, controlH } from "@/components/ui/control";
import {
  fetchGoogleFontFamilies,
  getPopularGoogleFonts,
  getSystemFonts,
  loadGoogleFont,
  normalizeFontFamily,
} from "@/lib/fonts/google-fonts";
import {
  readRecentFonts,
  rememberRecentFont,
  RECENT_FONTS_CHANGED,
} from "@/lib/fonts/recent-fonts";
import {
  BRAND_KIT_CHANGED,
  brandKitFonts,
  loadBrandKit,
} from "@/lib/studio/brand-kit";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useIsPhone } from "@/hooks/use-is-phone";

interface FontSelectProps {
  value: string;
  onChange: (family: string) => void;
  disabled?: boolean;
  /** Dense trigger for floating toolbars (no label, fixed width). */
  compact?: boolean;
  className?: string;
}

const MAX_SEARCH_RESULTS = 80;

type FontGroup = { label: string; items: string[] };

export function FontSelect({
  value,
  onChange,
  disabled,
  compact = false,
  className,
}: FontSelectProps) {
  const t = useTranslations("editor.typography");
  const isPhone = useIsPhone();
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [families, setFamilies] = useState<string[]>([]);
  const [brandFonts, setBrandFonts] = useState<string[]>([]);
  const [recentFonts, setRecentFonts] = useState<string[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingFont, setLoadingFont] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const current = normalizeFontFamily(value);

  useEffect(() => {
    const refreshBrand = () => setBrandFonts(brandKitFonts(loadBrandKit()));
    const refreshRecent = () => setRecentFonts(readRecentFonts());
    refreshBrand();
    refreshRecent();
    window.addEventListener(BRAND_KIT_CHANGED, refreshBrand);
    window.addEventListener(RECENT_FONTS_CHANGED, refreshRecent);
    return () => {
      window.removeEventListener(BRAND_KIT_CHANGED, refreshBrand);
      window.removeEventListener(RECENT_FONTS_CHANGED, refreshRecent);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    if (families.length > 0 || loadingList) return;
    setLoadingList(true);
    setError(null);
    void fetchGoogleFontFamilies()
      .then((list) => setFamilies(list))
      .catch(() => setError(t("loadError")))
      .finally(() => setLoadingList(false));
  }, [open, families.length, loadingList, t]);

  useEffect(() => {
    if (!open) return;
    const warm = [
      ...getPopularGoogleFonts().slice(0, 12),
      ...recentFonts.slice(0, 8),
      ...getSystemFonts(),
      current,
    ];
    void Promise.all(
      Array.from(new Set(warm)).map((family) => loadGoogleFont(family)),
    );
  }, [open, recentFonts, current]);

  const options = useMemo(() => {
    const q = query.trim().toLowerCase();
    const system = [...getSystemFonts()];
    const popular = [...getPopularGoogleFonts()];
    const brand = brandFonts;
    const recent = [
      current,
      ...recentFonts.filter((f) => f !== current),
    ].slice(0, 10);

    if (!q) {
      // Browse mode: curated only — no A–Z dump.
      const reserved = new Set<string>([...brand, ...recent, ...system]);
      const popularOnly = popular.filter((f) => !reserved.has(f));
      const groups: FontGroup[] = [
        ...(brand.length > 0
          ? [{ label: t("groups.brandKit"), items: brand }]
          : []),
        { label: t("groups.recent"), items: recent },
        { label: t("groups.popular"), items: popularOnly },
        { label: t("groups.system"), items: system },
      ];
      return { groups, searching: false };
    }

    const pool =
      families.length > 0
        ? families
        : Array.from(new Set([...brand, ...recent, ...system, ...popular]));
    const matched = pool
      .filter((f) => f.toLowerCase().includes(q))
      .slice(0, MAX_SEARCH_RESULTS);

    return {
      groups: [
        {
          label: t("groups.found", { count: matched.length }),
          items: matched,
        },
      ],
      searching: true,
    };
  }, [query, families, brandFonts, recentFonts, current, t]);

  const applyFont = async (family: string) => {
    setLoadingFont(true);
    try {
      await loadGoogleFont(family);
      rememberRecentFont(family);
      setRecentFonts(readRecentFonts());
      onChange(family);
      setOpen(false);
      setQuery("");
    } finally {
      setLoadingFont(false);
    }
  };

  return (
    <div
      className={cn(
        "relative flex flex-col",
        compact ? "gap-0" : "gap-1.5",
        className,
      )}
    >
      {!compact && (
        <span className="text-[13px] font-medium text-muted-foreground">
          {t("font")}
        </span>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled || loadingFont}
            title={compact ? current : undefined}
            className={cn(
              controlField,
              "flex items-center gap-2 py-0 text-left text-foreground transition-colors",
              "hover:bg-muted/60 data-[state=open]:bg-muted/60 disabled:opacity-60",
              compact ? "w-[12.5rem]" : "w-full",
            )}
          >
            <span
              className="min-w-0 flex-1 truncate"
              style={{ fontFamily: `"${current}", sans-serif` }}
            >
              {current}
            </span>
            {loadingFont ? (
              <Loader2 className="size-3.5 shrink-0 animate-spin text-muted-foreground" />
            ) : (
              <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent
          align={isPhone ? "center" : "start"}
          side={compact || isPhone ? "top" : "left"}
          sideOffset={isPhone ? 10 : 24}
          collisionPadding={isPhone ? 12 : 14}
          avoidCollisions
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            requestAnimationFrame(() => searchRef.current?.focus());
          }}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onWheel={(event) => event.stopPropagation()}
          onTouchMove={(event) => event.stopPropagation()}
          className={cn(
            "flex flex-col gap-0 overflow-hidden rounded-2xl p-1.5",
            isPhone
              ? "w-[min(22rem,calc(100vw-1.25rem))]"
              : "w-[min(22rem,calc(100vw-1.5rem))] sm:w-[26rem]",
          )}
          style={{
            maxHeight: isPhone
              ? "min(22rem, var(--radix-popover-content-available-height, 70dvh))"
              : "min(28rem, var(--radix-popover-content-available-height))",
          }}
        >
          <div className="relative shrink-0">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchGoogleFonts")}
              className={cn(
                controlH,
                "w-full rounded-md border-none bg-muted/40 pl-10 pr-3 text-[13px] text-foreground shadow-none outline-none placeholder:text-muted-foreground/70 focus:bg-muted/60",
              )}
            />
          </div>

          <div className="mt-1.5 max-h-[min(16rem,50dvh)] min-h-0 flex-1 overflow-y-auto overscroll-contain sm:max-h-80">
            {loadingList && options.searching && families.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-8 text-[13px] text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" />
                {t("loadingFonts")}
              </div>
            ) : error && options.searching ? (
              <p className="px-3 py-6 text-center text-[13px] text-destructive">
                {error}
              </p>
            ) : options.groups.every((group) => group.items.length === 0) ? (
              <p className="px-3 py-6 text-center text-[13px] text-muted-foreground">
                {t("noResults")}
              </p>
            ) : (
              options.groups.map((group) =>
                group.items.length === 0 ? null : (
                  <div key={group.label} className="mb-1">
                    <p className="sticky top-0 z-[1] bg-popover px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground">
                      {group.label}
                    </p>
                    {group.items.map((family) => {
                      const selected = family === current;
                      return (
                        <button
                          key={`${group.label}-${family}`}
                          type="button"
                          onMouseEnter={() => {
                            void loadGoogleFont(family);
                          }}
                          onClick={() => void applyFont(family)}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2.5 text-left text-[13px] font-normal transition-colors",
                            selected
                              ? "bg-muted/50 text-foreground"
                              : "text-foreground hover:bg-muted/40",
                          )}
                        >
                          <span
                            className="min-w-0 flex-1 truncate text-[15px] leading-snug"
                            style={{ fontFamily: `"${family}", sans-serif` }}
                          >
                            {family}
                          </span>
                          <Check
                            className={cn(
                              "size-3.5 shrink-0 text-foreground",
                              selected ? "opacity-100" : "opacity-0",
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                ),
              )
            )}
          </div>

          {!options.searching ? (
            <p className="shrink-0 px-2.5 pb-1 pt-2 text-[12px] leading-snug text-muted-foreground">
              {t("searchHint")}
            </p>
          ) : null}
        </PopoverContent>
      </Popover>
    </div>
  );
}
