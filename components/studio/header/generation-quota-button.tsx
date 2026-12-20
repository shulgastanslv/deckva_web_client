"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { getMyGenerationQuota } from "@/actions/generate-canvas";
import { InfinityIcon } from "@/components/icons/infinity";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { queryKeys } from "@/lib/keys";

export function GenerationQuotaButton() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const t = useTranslations("studio.generations");
  const common = useTranslations("common");
  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: queryKeys.user.generationQuota(userId ?? ""),
    queryFn: () => getMyGenerationQuota(),
    enabled: Boolean(userId),
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    // The server counts successful jobs from midnight UTC.
    refetchInterval: () => 86_400_000 - (Date.now() % 86_400_000) + 1000,
  });

  if (!userId) return null;
  const quota = isError ? null : data;
  const remaining = quota?.remaining ?? t("unlimited");
  const usage = quota && (
    <span className="inline-flex items-center tabular-nums">
      {quota.limit ?? <InfinityIcon className="size-5 stroke-[1.5]" label={t("unlimited")} />}
    </span>
  );

  return (
    <Popover
      onOpenChange={(open) => {
        if (open && !isFetching) void refetch();
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="secondary"
          className="gap-1 px-2.5 font-normal"
          aria-label={quota
            ? `${t("label")}. ${t("used")}: ${quota.used}/${quota.limit ?? t("unlimited")}`
            : t("label")}
        >
          <span className="hidden text-muted-foreground lg:inline">{t("label")}</span>
          {usage ?? "—"}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={12}
        className="w-72 max-w-[calc(100vw-1.5rem)] p-4 text-[13px]"
        aria-label={t("label")}
      >
        <h2 className="font-medium">{t("today")}</h2>
        {quota ? (
          <>
            <div className="mt-3 flex items-center justify-between gap-2 tabular-nums">
              <span className="text-muted-foreground">{t("used")}</span>
              {usage}
            </div>
            {quota.limit !== null && quota.limit > 0 && (
              <div aria-hidden className="mt-2 h-1 overflow-hidden rounded-md bg-muted">
                <div
                  className="h-full rounded-md bg-foreground"
                  style={{ width: `${Math.min(100, quota.used / quota.limit * 100)}%` }}
                />
              </div>
            )}
            <p className="mt-2 tabular-nums">{t("remaining", { remaining })}</p>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t("hint")}</p>
          </>
        ) : isPending ? (
          <p className="mt-3 text-muted-foreground">{common("loading")}</p>
        ) : (
          <div className="mt-3 space-y-2">
            <p>{t("unavailable")}</p>
            <Button variant="secondary" disabled={isFetching} onClick={() => void refetch()}>
              {common("tryAgain")}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
