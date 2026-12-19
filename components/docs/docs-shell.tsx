"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";

import { AuthModal } from "@/components/auth/auth-modal";
import { HomeIcon as Home } from "@/components/icons/home";
import { LogInIcon as LogIn } from "@/components/icons/log-in";
import { LogOutIcon as LogOut } from "@/components/icons/log-out";
import { MenuIcon as Menu } from "@/components/icons/menu";
import { SearchIcon as Search } from "@/components/icons/search";
import { XIcon as X } from "@/components/icons/x";
import Logo from "@/components/logo/logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { controlField } from "@/components/ui/control";
import {
  DOC_GROUPS,
  type DocGroupId,
} from "@/lib/docs/types";
import { searchDocs } from "@/lib/docs/pages";
import type { DocsNavItem, DocsTocItem } from "@/lib/docs/nav";
import { isAppLocale, type AppLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function DocsShell({
  nav,
  toc,
  children,
}: {
  nav: DocsNavItem[];
  toc: DocsTocItem[];
  children: ReactNode;
}) {
  const t = useTranslations("docs");
  const tl = useTranslations("landing");
  const tLegal = useTranslations("dialogs.legal");
  const localeRaw = useLocale();
  const locale: AppLocale = isAppLocale(localeRaw) ? localeRaw : "ru";
  const pathname = usePathname();
  const router = useRouter();
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [activeId, setActiveId] = useState(toc[0]?.id ?? "");

  const results = useMemo(() => searchDocs(locale, query), [locale, query]);
  const searchItems = query.trim()
    ? results
    : nav.map((item) => ({
        slug: item.slug,
        href: item.href,
        title: item.title,
        description: "",
      }));
  const navBySlug = useMemo(
    () => new Map(nav.map((item) => [item.slug, item])),
    [nav],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setNavOpen(false);
    setSearchOpen(false);
    setQuery("");
  }, [pathname]);

  useEffect(() => {
    const ids = toc.map((item) => item.id);
    if (ids.length === 0) return;
    const nodes = ids
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveId(visible.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.25, 1] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [toc, pathname]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-2 px-3 sm:px-5">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="lg:hidden"
            aria-label={t("menu")}
            onClick={() => setNavOpen((open) => !open)}
          >
            {navOpen ? (
              <X className="size-5 stroke-[1.5]" />
            ) : (
              <Menu className="size-5 stroke-[1.5]" />
            )}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={t("accountMenu")}
                className="inline-flex h-10 items-center rounded-md px-1 text-foreground outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/20 data-[state=open]:bg-muted/50"
              >
                <Logo width={36} height={36} href="" className="shrink-0" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-[220px] w-auto p-1.5">
              <DropdownMenuItem
                className="gap-2.5 px-2.5"
                onSelect={() => router.push("/")}
              >
                <Home className="size-5 stroke-[1.5] text-muted-foreground" />
                {tl("chrome.home")}
              </DropdownMenuItem>
              {signedIn ? (
                <DropdownMenuItem
                  className="gap-2.5 px-2.5"
                  onSelect={() => {
                    void signOut({ callbackUrl: window.location.pathname });
                  }}
                >
                  <LogOut className="size-5 stroke-[1.5] text-muted-foreground" />
                  {tLegal("signOutAccount")}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  className="gap-2.5 px-2.5"
                  onSelect={() => setAuthOpen(true)}
                >
                  <LogIn className="size-5 stroke-[1.5] text-muted-foreground" />
                  {tLegal("signInAccount")}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className={cn(
              controlField,
              "ml-auto hidden w-[min(100%,280px)] items-center justify-between text-muted-foreground md:inline-flex",
            )}
          >
            <span className="inline-flex items-center gap-2">
              <Search className="size-5 stroke-[1.5]" />
              {t("search")}
            </span>
            <kbd className="text-[11px] tracking-wide">Ctrl K</kbd>
          </button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="ml-auto md:ml-0 md:hidden"
            aria-label={t("search")}
            onClick={() => setSearchOpen(true)}
          >
            <Search className="size-5 stroke-[1.5]" />
          </Button>
          <LocaleSwitcher className="size-10 text-foreground hover:bg-muted/60" />
          <ThemeSwitcher className="size-10 text-foreground hover:bg-muted/60" />
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[220px_minmax(0,1fr)_190px] xl:grid-cols-[240px_minmax(0,1fr)_200px]">
        <aside
          className={cn(
            "border-transparent lg:sticky lg:top-14 lg:block lg:h-[calc(100dvh-3.5rem)] lg:overflow-y-auto",
            navOpen ? "block" : "hidden",
          )}
        >
          <nav className="px-4 py-6 lg:px-5">
            {DOC_GROUPS.map((group) => (
              <div key={group.id} className="mb-6">
                <p className="px-2 text-[11px] font-normal tracking-[0.12em] text-muted-foreground uppercase">
                  {t(`groups.${group.id as DocGroupId}`)}
                </p>
                <ul className="mt-2 space-y-0.5">
                  {group.slugs.map((slug) => {
                    const item = navBySlug.get(slug);
                    if (!item) return null;
                    const active =
                      pathname === item.href ||
                      (slug === "overview" && pathname === "/help");
                    return (
                      <li key={slug}>
                        <Link
                          href={item.href}
                          className={cn(
                            "block rounded-md px-2 py-1.5 text-[13px] font-normal transition-colors",
                            active
                              ? "bg-muted/50 text-foreground"
                              : "text-muted-foreground hover:bg-muted/30 hover:text-foreground",
                          )}
                        >
                          {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 px-5 py-10 sm:px-10 lg:px-12">{children}</main>

        <aside className="hidden lg:sticky lg:top-14 lg:block lg:h-[calc(100dvh-3.5rem)] lg:overflow-y-auto">
          <div className="px-5 py-10">
            <p className="text-[11px] font-normal tracking-[0.12em] text-muted-foreground uppercase">
              {t("onThisPage")}
            </p>
            <ul className="mt-3 space-y-1.5">
              {toc.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={cn(
                      "block text-[13px] leading-snug transition-colors",
                      activeId === item.id
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-8 space-y-2 text-[13px]">
              <Link href="/privacy" className="block text-muted-foreground hover:text-foreground">
                {t("privacy")}
              </Link>
              <Link href="/terms" className="block text-muted-foreground hover:text-foreground">
                {t("terms")}
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {searchOpen ? (
        <div className="fixed inset-0 z-50 bg-background/60 p-4 backdrop-blur-sm">
          <button
            type="button"
            className="absolute inset-0"
            aria-label={t("closeSearch")}
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative mx-auto mt-[12vh] w-full max-w-lg rounded-2xl bg-popover p-2 text-popover-foreground shadow-sm dark:border dark:border-border/50">
            <div className="flex items-center gap-2 px-2">
              <Search className="size-5 stroke-[1.5] text-muted-foreground" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("searchPlaceholder")}
                className="h-10 w-full bg-transparent text-[14px] outline-none placeholder:text-muted-foreground"
              />
            </div>
            <ul className="max-h-80 overflow-y-auto p-1">
              {searchItems.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={item.href}
                    className="block rounded-md px-3 py-2.5 hover:bg-muted/50"
                  >
                    <p className="text-[13px] font-normal text-foreground">{item.title}</p>
                    {item.description ? (
                      <p className="mt-0.5 text-[12px] text-muted-foreground">
                        {item.description}
                      </p>
                    ) : null}
                  </Link>
                </li>
              ))}
              {query.trim() && results.length === 0 ? (
                <li className="px-3 py-6 text-center text-[13px] text-muted-foreground">
                  {t("noResults")}
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      ) : null}
      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </div>
  );
}
