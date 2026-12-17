"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import Logo from "@/components/logo/logo";
import { PanelLeftCloseIcon as PanelLeftClose } from "@/components/icons/panel-left-close";
import { SearchIcon as Search } from "@/components/icons/search";
import { StudioSidebarSearchDialog } from "@/components/studio/sidebar/studio-sidebar-search-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { controlSize } from "@/components/ui/control";
import { cn } from "@/lib/utils";

/** Logo + search + collapse at the top of the studio sidebar. */
export function StudioSidebarChrome({
  onCollapse,
}: {
  onCollapse?: () => void;
}) {
  const tn = useTranslations("studio.nav");
  const t = useTranslations("studio.create");
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-2 px-3.5 pb-2">
        <button
          type="button"
          onClick={() => router.push("/studio")}
          aria-label={tn("studioHome")}
          className={cn(
            controlSize,
            "relative flex shrink-0 items-center justify-center overflow-hidden transition-opacity hover:opacity-80",
          )}
        >
          <Logo
            width={36}
            height={36}
            href="/studio"
            className="shrink-0 hover:rotate-0"
          />
        </button>

        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={t("searchChats")}
                className={cn(
                  controlSize,
                  "inline-flex items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground",
                )}
              >
                <Search className="size-5 stroke-[1.5]" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6}>
              {t("searchChats")}
            </TooltipContent>
          </Tooltip>

          {onCollapse ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={onCollapse}
                  aria-label={tn("hideSidebar")}
                  className={cn(
                    controlSize,
                    "hidden items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground md:flex",
                  )}
                >
                  <PanelLeftClose className="size-5 stroke-[1.5]" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={6}>
                {tn("hideSidebar")}
              </TooltipContent>
            </Tooltip>
          ) : null}
        </div>
      </div>

      <StudioSidebarSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
      />
    </>
  );
}
