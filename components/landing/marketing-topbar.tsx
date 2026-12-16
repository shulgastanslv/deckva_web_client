"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import Logo from "@/components/logo/logo";
import { Button } from "@/components/ui/button";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

export function MarketingTopbar() {
  const t = useTranslations("landing");
  const tc = useTranslations("common");

  return (
    <header className="sticky top-0 z-40 bg-[var(--wash-2)]/75 backdrop-blur-xl dark:bg-background/75">
      <div className="mx-auto flex h-16 max-w-[1100px] items-center gap-2 px-2 sm:px-8">
        <Link href="/" className="flex items-center gap-3 text-foreground">
          <Logo width={36} height={36} className="shrink-0" />
        </Link>
        <nav className="ml-7 hidden items-center gap-6 text-[15px] font-normal text-muted-foreground sm:flex">
          <Link href="/" className="hover:text-foreground">
            {t("chrome.home")}
          </Link>
          <Link href="/blog" className="hover:text-foreground">
            {t("chrome.blog")}
          </Link>
          <Link href="/privacy" className="hover:text-foreground">
            {tc("privacy")}
          </Link>
          <Link href="/terms" className="hover:text-foreground">
            {tc("terms")}
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <LocaleSwitcher className="size-10 text-foreground hover:bg-muted/60" />
          <ThemeSwitcher className="size-10 text-foreground hover:bg-muted/60" />
          <Button
            asChild
            className="ml-1.5 h-11 rounded-md bg-foreground px-5 text-[15px] font-normal text-background hover:bg-foreground/90"
          >
            <Link href="/studio">{t("ctaStudio")}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
