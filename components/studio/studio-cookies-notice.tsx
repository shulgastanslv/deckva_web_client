"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { CookieIcon } from "@/components/icons/cookie";
import { Button } from "@/components/ui/button";
import { navIconClass } from "@/components/canvas/sidebar/sidebar-ui";
import {
  hasAcceptedCookies,
  markCookiesAccepted,
} from "@/lib/editor-prefs";
import { cn } from "@/lib/utils";

/** Post-auth cookie tip — semantic tokens so it works in light and dark. */
export function StudioCookiesNotice() {
  const { status } = useSession();
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") {
      setOpen(false);
      return;
    }
    if (hasAcceptedCookies()) {
      setOpen(false);
      return;
    }
    setOpen(true);
  }, [status]);

  if (!open) return null;

  const dismiss = () => {
    markCookiesAccepted();
    setOpen(false);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-auto fixed right-4 bottom-4 z-[55] w-[min(22rem,calc(100vw-2rem))]",
        "rounded-2xl bg-background p-3.5 text-foreground",
        "border border-border/50 shadow-sm",
      )}
    >
      <div className="flex gap-3">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted/40 text-foreground"
          aria-hidden
        >
          <CookieIcon className={navIconClass} />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-[13px] font-normal leading-snug text-foreground">
            {t("cookiesAccepted")}
          </p>
          <p className="text-[12px] leading-snug text-muted-foreground">
            {t("cookiesAcceptedHint")}
          </p>
        </div>
      </div>
      <div className="mt-3 flex justify-end">
        <Button type="button" variant="secondary" onClick={dismiss}>
          {t("gotIt")}
        </Button>
      </div>
    </div>
  );
}
