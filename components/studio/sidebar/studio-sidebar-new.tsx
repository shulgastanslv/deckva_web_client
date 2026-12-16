"use client";

import Link from "next/link";
import { SquarePenIcon as SquarePen } from "@/components/icons/square-pen";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

export function StudioSidebarNew() {
  const t = useTranslations("studio.create");

  return (
    <div className="px-2.5 pb-2">
      <Link
        href="/studio"
        data-tour="create"
        className={cn(
          "flex h-9 w-full items-center justify-start gap-2.5 rounded-md bg-muted/40 px-2.5 text-[13px] font-normal text-foreground",
          "hover:bg-muted/60",
        )}
      >
        <SquarePen className="size-5 stroke-[1.5]" />
        {t("newChat")}
      </Link>
    </div>
  );
}
