"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { CloudIcon as Cloud } from "@/components/icons/cloud";
import { CloudOffIcon as CloudOff } from "@/components/icons/cloud-off";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInfinityManager } from "@/context/infinity-canvas";
import { useCarouselPublishStale } from "@/hooks/use-carousel-publish-stale";
import { republishCarouselNow } from "@/lib/studio/publish-selection";
import { cn } from "@/lib/utils";
import { useInfinityStore } from "@/store/useInfinityStore";

export function CanvasSaveCloud({
  persist,
  isDirty,
  buttonClassName,
  iconClassName,
}: {
  persist: () => Promise<unknown>;
  isDirty: boolean;
  buttonClassName?: string;
  iconClassName?: string;
}) {
  const t = useTranslations("infinity.header");
  const tGenerate = useTranslations("infinity.generate");
  const manager = useInfinityManager();
  const canvasId = useInfinityStore((s) => s.canvasId);
  const canvasTitle = useInfinityStore((s) => s.canvasTitle);
  const { stale } = useCarouselPublishStale();
  const [busy, setBusy] = useState(false);

  const saveLabel = isDirty ? t("unsaved") : t("saved");
  const label = stale ? t("carouselChanged") : saveLabel;

  const icon = isDirty ? (
    <CloudOff className={iconClassName} />
  ) : (
    <Cloud className={iconClassName} />
  );

  const buttonClass = cn(
    "relative rounded-md transition-opacity duration-200 delay-75 hover:opacity-80",
    stale
      ? "text-primary hover:text-primary"
      : isDirty
        ? "text-sky-600 hover:text-sky-600 dark:text-sky-400 dark:hover:text-sky-400"
        : "text-muted-foreground",
    buttonClassName,
  );

  const glow = stale ? (
    <span
      aria-hidden
      className="pointer-events-none absolute top-1 right-1 size-1.5 animate-pulse rounded-full bg-primary"
    />
  ) : null;

  const updateCarousel = async () => {
    if (!manager || !canvasId || busy) return;
    setBusy(true);
    try {
      if (isDirty) {
        const saved = await persist();
        if (
          saved &&
          typeof saved === "object" &&
          "success" in saved &&
          saved.success === false
        ) {
          return;
        }
      }
      const result = await republishCarouselNow({
        manager,
        canvasId,
        title: canvasTitle,
      });
      if (result.success === false) {
        toast.error(t("carouselUpdateFailed"));
        return;
      }
      toast.success(tGenerate("publishUpdated", { title: result.title }));
    } finally {
      setBusy(false);
    }
  };

  if (!stale) {
    return (
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className={buttonClass}
        title={label}
        aria-label={label}
        onClick={() => void persist()}
      >
        {icon}
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className={buttonClass}
          title={label}
          aria-label={label}
          disabled={busy}
        >
          {icon}
          {glow}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-44">
        {isDirty ? (
          <DropdownMenuItem
            disabled={busy}
            onSelect={() => {
              void persist();
            }}
          >
            {t("save")}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          disabled={busy}
          onSelect={() => {
            void updateCarousel();
          }}
        >
          {t("updateCarousel")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
