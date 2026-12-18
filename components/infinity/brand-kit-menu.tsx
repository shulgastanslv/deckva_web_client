"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { listBrandKits, type BrandKitListItem } from "@/actions/brand-kit";
import { CheckIcon as Check } from "@/components/icons/check";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { SwatchBookIcon as SwatchBook } from "@/components/icons/swatch-book";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInfinityStore } from "@/store/useInfinityStore";
import { cn } from "@/lib/utils";

export function InfinityBrandKitMenu({
  triggerClassName,
}: {
  triggerClassName?: string;
}) {
  const t = useTranslations("infinity.header");
  const tc = useTranslations("common");
  const brandKitId = useInfinityStore((s) => s.brandKitId);
  const [brands, setBrands] = useState<BrandKitListItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void listBrandKits()
      .then((result) => {
        if (cancelled || !result.success) return;
        setBrands(result.brands);
        const state = useInfinityStore.getState();
        if (!state.brandKitId && result.brands[0]) {
          const first = result.brands[0];
          state.setBrandKit(first.id, first.name);
        } else if (
          state.brandKitId &&
          !result.brands.some((row) => row.id === state.brandKitId)
        ) {
          const first = result.brands[0];
          state.setBrandKit(first?.id ?? null, first?.name ?? null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const select = (id: string | null, name: string | null) => {
    useInfinityStore.getState().setBrandKit(id, name);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn(
            "gap-1 rounded-md px-2 text-muted-foreground hover:bg-muted/50 hover:text-foreground data-[state=open]:bg-muted/50 data-[state=open]:text-foreground",
            triggerClassName,
          )}
          aria-label={t.has("brandKit") ? t("brandKit") : "Brand Kit"}
        >
          <SwatchBook className="size-5 stroke-[1.5]" />
          <ChevronDown className="size-3 stroke-[1.5] opacity-70" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        side="bottom"
        sideOffset={8}
        className="min-w-56 rounded-2xl p-1.5"
      >
        <DropdownMenuLabel className="px-2.5 py-1.5 text-[12px] font-normal text-muted-foreground">
          {t.has("brandKit") ? t("brandKit") : "Brand Kit"}
        </DropdownMenuLabel>
        <DropdownMenuItem
          className="cursor-pointer gap-2 rounded-md px-2.5 py-2 text-[13px] font-normal focus:bg-muted/50"
          onSelect={() => select(null, null)}
        >
          <span className="flex size-4 shrink-0 items-center justify-center">
            {!brandKitId ? (
              <Check className="size-3.5 stroke-[1.5]" />
            ) : null}
          </span>
          <span className="min-w-0 flex-1 truncate">
            {t.has("brandKitNone") ? t("brandKitNone") : tc("none")}
          </span>
        </DropdownMenuItem>
        {brands.length > 0 ? <DropdownMenuSeparator /> : null}
        {loading && brands.length === 0 ? (
          <p className="px-2.5 py-3 text-center text-[12px] text-muted-foreground">
            …
          </p>
        ) : null}
        {brands.map((brand) => {
          const selected = brandKitId === brand.id;
          const logo = brand.logos[0];
          return (
            <DropdownMenuItem
              key={brand.id}
              className="cursor-pointer gap-2 rounded-md px-2.5 py-2 text-[13px] font-normal focus:bg-muted/50"
              onSelect={() => select(brand.id, brand.name)}
            >
              <span className="flex size-4 shrink-0 items-center justify-center">
                {selected ? (
                  <Check className="size-3.5 stroke-[1.5]" />
                ) : null}
              </span>
              <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted/70">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="" className="size-full object-cover" />
                ) : (
                  <SwatchBook className="size-3.5 stroke-[1.5] text-muted-foreground" />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate">{brand.name}</span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
