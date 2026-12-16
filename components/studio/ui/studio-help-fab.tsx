"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { BadgeHelpIcon as BadgeHelp } from "@/components/icons/badge-help";
import { FlameIcon as Flame } from "@/components/icons/flame";
import { GlobeIcon as Globe } from "@/components/icons/globe";
import { MessageSquareTextIcon as MessageSquare } from "@/components/icons/message-square-text";
import { SearchIcon as Search } from "@/components/icons/search";
import { SendIcon as Send } from "@/components/icons/send";

import { FeedbackDialog } from "@/components/help/feedback-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { locales, type AppLocale } from "@/lib/i18n/config";
import { setAppLocale } from "@/lib/i18n/set-locale";
import { supportMailto } from "@/lib/support";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const itemClass =
  "cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50";

export function StudioHelpFab() {
  const t = useTranslations("studio.helpFab");
  const tCommon = useTranslations("common");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [localePending, startLocaleTransition] = useTransition();

  if (pathname.startsWith("/studio/editor")) return null;

  const pickLocale = (next: AppLocale) => {
    if (next === locale || localePending) return;
    startLocaleTransition(async () => {
      const res = await setAppLocale(next);
      if (res.ok) router.refresh();
    });
  };

  return (
    <>
      <div
        className={cn(
          "pointer-events-none absolute z-40",
          "right-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:right-5 md:bottom-5",
        )}
      >
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={t("open")}
              className={cn(
                "pointer-events-auto inline-flex size-11 items-center justify-center rounded-full",
                "bg-sky-100 text-sky-950 shadow-sm transition-colors",
                "hover:bg-sky-200/90",
                "dark:bg-sky-950/70 dark:text-sky-100 dark:hover:bg-sky-900/80",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
              )}
            >
              <BadgeHelp className="size-5 stroke-[1.5]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="end"
            sideOffset={10}
            className="w-56 rounded-2xl p-1.5"
          >
            <DropdownMenuItem className={itemClass} asChild>
              <Link
                href="/whats-new"
                onClick={() =>
                  trackEvent("studio_help_fab", { action: "whats_new" })
                }
              >
                <Flame className="size-4 shrink-0 stroke-[1.5]" />
                <span className="min-w-0 flex-1">{t("whatsNew")}</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator className="my-1.5 bg-border/50" />

            <DropdownMenuItem className={itemClass} asChild>
              <Link
                href="/help"
                onClick={() =>
                  trackEvent("studio_help_fab", { action: "help_center" })
                }
              >
                <Search className="size-4 shrink-0 stroke-[1.5]" />
                <span className="min-w-0 flex-1">{t("helpCenter")}</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className={itemClass} asChild>
              <a
                href={supportMailto()}
                onClick={() =>
                  trackEvent("studio_help_fab", { action: "support" })
                }
              >
                <MessageSquare className="size-4 shrink-0 stroke-[1.5]" />
                <span className="min-w-0 flex-1">{t("contactSupport")}</span>
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem
              className={itemClass}
              onSelect={() => {
                trackEvent("studio_help_fab", { action: "feedback" });
                setFeedbackOpen(true);
              }}
            >
              <Send className="size-4 shrink-0 stroke-[1.5]" />
              <span className="min-w-0 flex-1">{t("shareFeedback")}</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator className="my-1.5 bg-border/50" />

            <DropdownMenuSub>
              <DropdownMenuSubTrigger
                className={cn(itemClass, "data-[state=open]:bg-muted/50")}
              >
                <Globe className="size-4 shrink-0 stroke-[1.5]" />
                <span className="min-w-0 flex-1 truncate">
                  {tCommon(`languages.${locale}`)}
                </span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="rounded-2xl p-1.5">
                {locales.map((code) => (
                  <DropdownMenuItem
                    key={code}
                    disabled={localePending}
                    onSelect={() => pickLocale(code)}
                    className={cn(
                      itemClass,
                      code === locale && "bg-muted/50 font-medium",
                    )}
                  >
                    {tCommon(`languages.${code}`)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
    </>
  );
}
