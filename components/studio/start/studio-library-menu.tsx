"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

import { useStudioCreate } from "@/components/studio/lib/use-studio-create";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/** Opens the Gamma-style template library dialog. */
export function StudioLibraryMenu({
  className,
  triggerClassName,
}: {
  className?: string;
  /** @deprecated kept for call-site compatibility */
  align?: "start" | "center" | "end";
  triggerClassName?: string;
}) {
  const t = useTranslations("studio.templateSuggest");
  const create = useStudioCreate();

  return (
    <Button
      variant="secondary"
      size="sm"
      className={cn(
        "shrink-0 rounded-md border-none bg-muted/25 px-2.5 text-[13px] font-normal text-muted-foreground shadow-none hover:bg-muted/50 hover:text-foreground sm:px-3",
        triggerClassName,
        className,
      )}
      onClick={() => {
        trackEvent("studio_template_suggest", { action: "browse_all" });
        create.openCommunity();
      }}
    >
      {t("browseAll")}
    </Button>
  );
}

/** Plain CTA for empty-state that opens the template library dialog. */
export function StudioLibraryLink({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  const t = useTranslations("studio.templateSuggest");
  const create = useStudioCreate();
  return (
    <button
      type="button"
      onClick={() => {
        trackEvent("studio_template_suggest", { action: "browse_empty" });
        create.openCommunity();
      }}
      className={className}
    >
      {children ?? t("browse")}
    </button>
  );
}

/** Full community page — used for publish hints / deep links. */
export function communityLibraryHref(): string {
  return "/studio/community";
}
