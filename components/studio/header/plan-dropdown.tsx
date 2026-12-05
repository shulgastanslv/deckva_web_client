"use client";

import { InfinityIcon } from "@/components/icons/infinity";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { DAILY_GENERATION_LIMIT } from "@/lib/studio/plans";
import { useGenerationStatus } from "@/lib/studio/queries";
import { cn } from "@/lib/utils";

export function PlanDropdown() {
  const t = useTranslations("studio.upgrade");
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const generation = useGenerationStatus(signedIn);
  const entitlement = generation.data?.entitlement;

  const unlimited = Boolean(entitlement?.unlimited);
  const remaining = Number.isFinite(entitlement?.remaining)
    ? entitlement!.remaining
    : DAILY_GENERATION_LIMIT;
  const limit = unlimited
    ? 0
    : entitlement?.limit || DAILY_GENERATION_LIMIT;

  const low = !unlimited && remaining <= 2;
  const label = unlimited ? (
    <InfinityIcon className="size-4" aria-hidden />
  ) : (
    <span className="tabular-nums">
      <span className={low ? "font-medium" : undefined}>{remaining}</span>
      <span className="text-muted-foreground">/{limit}</span>
    </span>
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="secondary"
          className={cn(
            "gap-1.5 rounded-md border-none px-2.5 text-[13px] font-normal text-foreground shadow-none data-[state=open]:bg-muted/60 sm:px-3",
            low
              ? "bg-muted/70 hover:bg-muted"
              : "bg-muted/40 hover:bg-muted/60",
          )}
        >
          <span className="inline-flex items-center">{label}</span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={10}
        className="w-[280px] rounded-2xl p-5"
      >
        <div className="flex flex-col">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              {t("dailyLimit")}
            </h3>
            <p className="inline-flex items-center text-sm font-medium tabular-nums text-foreground">
              {label}
            </p>
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            {unlimited
              ? t("unlimitedDaily")
              : t("remainingDaily", {
                  remaining,
                  limit,
                })}
          </p>
          {unlimited ? null : (
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
              {t("resetsHint")}
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
