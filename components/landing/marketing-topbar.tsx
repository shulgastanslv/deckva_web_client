"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import Logo from "@/components/logo/logo";
import { Button } from "@/components/ui/button";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

export function MarketingTopbar() {
  const t = useTranslations("landing");

  return (
    <header className="sticky top-0 z-40 border-b border-border/40 bg-[var(--wash-2)]/90 backdrop-blur-xl dark:bg-background/90">
      <div className="mx-auto flex h-14 max-w-[1100px] items-center gap-3 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-foreground">
          <Logo width={28} height={28} className="shrink-0" />
          <span className="text-[15px] font-semibold tracking-tight">Deckva</span>
        </Link>
        <nav className="ml-6 hidden items-center gap-5 text-[13px] font-normal text-muted-foreground sm:flex">
          <Link href="/" className="hover:text-foreground">
            {t("chrome.home")}
          </Link>
          <Link href="/blog" className="hover:text-foreground">
            {t("chrome.blog")}
          </Link>
          <Link href="/#pricing" className="hover:text-foreground">
            {t("nav.price")}
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <LocaleSwitcher className="size-9 text-foreground hover:bg-muted/60" />
          <ThemeSwitcher className="size-9 text-foreground hover:bg-muted/60" />
          <Button
            asChild
            className="ml-1 h-9 rounded-md bg-foreground px-3.5 text-[13px] font-normal text-background hover:bg-foreground/90"
          >
            <Link href="/studio">{t("ctaStudio")}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
