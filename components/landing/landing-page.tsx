"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { ArrowDownIcon as ArrowDown } from "@/components/icons/arrow-down";
import { MenuIcon as Menu } from "@/components/icons/menu";
import { XIcon as X } from "@/components/icons/x";

import Logo, { WhiteLogo } from "@/components/logo/logo";
import { Button } from "@/components/ui/button";
import {
  MiroBoard,
  landSectionPad,
  landWash,
} from "@/components/landing/landing-shell";
import { HeroSection } from "@/components/landing/hero-stage";
import { FeatureBlocks } from "@/components/landing/feature-blocks";
import { CommunitySection } from "@/components/landing/community-section";
import { LandingBeat } from "@/components/landing/landing-beat";
import { FaqSection } from "@/components/landing/faq-section";
import { PricingSection } from "@/components/landing/pricing-section";
import {
  InstagramIcon,
  TelegramIcon,
  ThreadsIcon,
} from "@/components/landing/brand-icons";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { trackEvent } from "@/lib/analytics";
import { SOCIAL_LINKS } from "@/lib/social";
import { DAILY_GENERATION_LIMIT } from "@/lib/studio/plans";
import { cn } from "@/lib/utils";

type ExtraModules = {
  examples: typeof import("./example-carousels");
  models: typeof import("./models-section");
  editor: typeof import("./editor-showcase");
};

const SOCIAL = [
  { key: "threads", name: "Threads", href: SOCIAL_LINKS.threads, Icon: ThreadsIcon },
  { key: "telegram", name: "Telegram", href: SOCIAL_LINKS.telegram, Icon: TelegramIcon },
  { key: "instagram", name: "Instagram", href: SOCIAL_LINKS.instagram, Icon: InstagramIcon },
] as const;

const FAQ_IDS = [
  "project",
  "output",
  "edit",
  "credits",
  "formats",
  "watermark",
  "price",
  "where",
  "mobile",
  "commercial",
] as const;

export function LandingPage() {
  const t = useTranslations("landing");
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [AuthModal, setAuthModal] = useState<
    typeof import("@/components/auth").AuthModal | null
  >(null);
  const [extras, setExtras] = useState<ExtraModules | null>(null);
  const { status } = useSession();
  const signedIn = status === "authenticated";

  const faqItems = useMemo(
    () =>
      FAQ_IDS.map((id) => ({
        value: id,
        q: t(`faq.${id}.q`),
        a:
          id === "price" || id === "credits"
            ? t(`faq.${id}.a`, { count: DAILY_GENERATION_LIMIT })
            : t(`faq.${id}.a`),
      })),
    [t],
  );

  const NAV = useMemo(
    () => [
      { name: t("nav.how"), link: "#features" },
      { name: t("nav.examples"), link: "#examples" },
      { name: t("nav.templates"), link: "#community" },
      { name: t("nav.models"), link: "#models" },
      { name: t("nav.seeIt"), link: "#studio" },
      { name: t("nav.price"), link: "#pricing" },
      { name: t("nav.questions"), link: "#faq" },
    ],
    [t],
  );

  const tc = useTranslations("common");

  const footerColumns = useMemo(
    () => [
      {
        title: t("menu.product"),
        links: [
          { name: t("ctaStudio"), href: "/studio" },
          { name: t("nav.how"), href: "#features" },
          { name: t("nav.examples"), href: "#examples" },
          { name: t("nav.templates"), href: "#community" },
          { name: t("nav.models"), href: "#models" },
          { name: t("nav.seeIt"), href: "#studio" },
          { name: t("nav.price"), href: "#pricing" },
        ],
      },
      {
        title: t("menu.make"),
        links: [
          { name: t("menu.startingLines"), href: "#features" },
          { name: t("nav.examples"), href: "#examples" },
          { name: t("nav.templates"), href: "#community" },
          { name: t("menu.aiGeneration"), href: "#models" },
          { name: t("nav.price"), href: "#pricing" },
        ],
      },
      {
        title: t("menu.findUs"),
        links: [
          { name: "Threads", href: SOCIAL_LINKS.threads },
          { name: "Telegram", href: SOCIAL_LINKS.telegram },
          { name: "Instagram", href: SOCIAL_LINKS.instagram },
        ],
      },
      {
        title: t("menu.help"),
        links: [
          { name: t("telegramSupport"), href: SOCIAL_LINKS.telegram },
          { name: t("nav.questions"), href: "#faq" },
          { name: tc("terms"), href: "/terms" },
          { name: tc("privacy"), href: "/privacy" },
        ],
      },
    ],
    [t, tc],
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const openAuth =
      params.get("auth") === "1" ||
      params.has("verify") ||
      params.has("reset") ||
      params.has("error");
    if (!openAuth) return;
    setAuthOpen(true);
  }, []);

  useEffect(() => {
    if (!authOpen || AuthModal) return;
    let cancelled = false;
    void import("@/components/auth").then((mod) => {
      if (!cancelled) setAuthModal(() => mod.AuthModal);
    });
    return () => {
      cancelled = true;
    };
  }, [authOpen, AuthModal]);

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => {
        void Promise.all([
          import("./example-carousels"),
          import("./models-section"),
          import("./editor-showcase"),
        ]).then(([examples, models, editor]) => {
          if (!cancelled) setExtras({ examples, models, editor });
        });
      }, 200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <div className="relative bg-[var(--wash-0)]">
      {authOpen && AuthModal ? (
        <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
      ) : null}

      <header className="fixed inset-x-0 top-0 z-[70] px-3 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-5 sm:pt-4">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-2 rounded-full bg-white/70 px-2 text-foreground backdrop-blur-xl dark:bg-muted/50 sm:gap-3 sm:px-3">
          <div className="flex min-w-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-10 rounded-full text-foreground hover:bg-muted/60 hover:text-foreground lg:hidden"
              aria-label={menuOpen ? t("chrome.closeMenu") : t("chrome.openMenu")}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Menu />
            </Button>
            <Logo width={36} height={36} className="shrink-0 text-foreground" />
            <nav className="ml-5 hidden items-center gap-5 text-sm font-medium text-muted-foreground lg:flex">
              {NAV.map((item) => (
                <a key={item.link} href={item.link} className="hover:text-foreground">
                  {item.name}
                </a>
              ))}
            </nav>
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <LocaleSwitcher className="h-10 w-10 text-foreground hover:bg-muted/60 hover:text-foreground" />
            <ThemeSwitcher className="h-10 w-10 text-foreground hover:bg-muted/60 hover:text-foreground" />
            {!signedIn ? (
              <button
                type="button"
                className="hidden px-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:inline"
                onClick={() => setAuthOpen(true)}
              >
                {t("ctaSignIn")}
              </button>
            ) : null}
            <Button
              asChild
              className="h-10 rounded-full bg-foreground px-4 text-background hover:bg-foreground/90"
            >
              <a
                href="/studio"
                onClick={() =>
                  trackEvent("landing_cta_click", { place: "nav_primary" })
                }
              >
                {t("ctaStudio")}
              </a>
            </Button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div className="lg:hidden">
          <button
            type="button"
            aria-label={t("chrome.closeMenu")}
            className="fixed inset-0 z-[60] bg-black/25 backdrop-blur-[2px]"
            onClick={() => setMenuOpen(false)}
          />
          <div className="fixed inset-x-3 z-[65] top-[calc(4.75rem+env(safe-area-inset-top))] overflow-auto rounded-4xl bg-background p-5 text-foreground dark:bg-card">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                {t("chrome.menu")}
              </p>
              <button
                type="button"
                aria-label={t("chrome.closeMenu")}
                onClick={() => setMenuOpen(false)}
                className="flex size-9 items-center justify-center rounded-xl bg-muted/40"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 space-y-1">
              {NAV.map((item) => (
                <a
                  key={item.link}
                  href={item.link}
                  className="block py-3 text-base font-medium"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.name}
                </a>
              ))}
            </div>
            {!signedIn ? (
              <button
                type="button"
                className="mt-4 block w-full text-center text-base font-medium"
                onClick={() => {
                  setMenuOpen(false);
                  setAuthOpen(true);
                }}
              >
                {t("ctaSignIn")}
              </button>
            ) : null}
            <a
              href="/studio"
              className="mt-4 flex h-12 items-center justify-center rounded-2xl bg-primary text-sm font-semibold text-white"
            >
              {t("ctaStudio")}
            </a>
          </div>
        </div>
      ) : null}

      <HeroSection />

      <main>
        <div className="land-wash" style={landWash(1, 2)}>
          <FeatureBlocks />
        </div>

        <div className="land-wash" style={landWash(2, 3)}>
          {extras ? <extras.examples.ExampleCarousels /> : null}
        </div>

        <div className="land-wash" style={landWash(3, 4)}>
          <CommunitySection />
        </div>

        <div className="land-wash" style={landWash(4, 5)}>
          {extras ? <extras.models.ModelsSection /> : null}
        </div>

        <div className="land-wash" style={landWash(5, 6)}>
          {extras ? <extras.editor.EditorShowcase /> : null}
        </div>

        <div className="land-wash" style={landWash(6, 7)}>
          <div
            className={cn(
              "mx-auto flex w-full max-w-[1200px] flex-col gap-2 sm:gap-3",
              landSectionPad,
            )}
          >
            <MiroBoard id="pricing">
              <PricingSection />
            </MiroBoard>

            <MiroBoard id="faq">
              <FaqSection items={faqItems} />
            </MiroBoard>
          </div>
        </div>
      </main>

      <section
        className="land-wash relative lg:h-[140vh]"
        style={landWash(7, 7)}
      >
        <div
          className={cn(
            "relative z-10 flex flex-col lg:sticky lg:top-0 lg:h-svh",
            landSectionPad,
          )}
        >
          <footer
            className={cn(
              "flex min-h-0 flex-1 flex-col overflow-hidden rounded-4xl",
              "bg-black text-white dark:bg-muted/50 dark:backdrop-blur-xl",
            )}
          >
            {/* Mobile: grouped footer */}
            <div className="flex flex-col gap-8 px-5 pt-8 pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:px-8 lg:hidden">
              <div className="flex items-center gap-3">
                <WhiteLogo width={32} height={32} />
                <span className="text-sm text-white/80">
                  Deckva © {new Date().getFullYear()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-5 gap-y-7">
                {footerColumns.map((column) => (
                  <div key={column.title} className="min-w-0">
                    <p className="text-[13px] font-semibold text-white">
                      {column.title}
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {column.links.map((item) => (
                        <li key={`${column.title}-${item.name}`}>
                          <a
                            href={item.href}
                            className="text-sm text-white/70 hover:text-white"
                            {...(item.href.startsWith("http")
                              ? {
                                  target: "_blank",
                                  rel: "noopener noreferrer",
                                }
                              : {})}
                          >
                            {item.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-5">
                {SOCIAL.map(({ key, name, href, Icon }) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    className="text-white/80 hover:text-white"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>

              <p className="text-xs leading-relaxed text-white/45">
                {t("freeLine", { count: DAILY_GENERATION_LIMIT })}
              </p>
            </div>

            {/* Desktop: full sticky footer */}
            <div className="mx-auto hidden h-full min-h-0 w-full max-w-[1440px] flex-1 flex-col overflow-y-auto px-5 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-10 sm:pt-16 lg:flex lg:justify-between lg:overflow-visible lg:px-[120px] lg:pt-20 lg:pb-10">
              <div className="grid shrink-0 grid-cols-2 gap-x-4 gap-y-5 sm:gap-x-6 sm:gap-y-6 lg:grid-cols-4 lg:gap-y-10">
                {footerColumns.map((column) => (
                  <div key={column.title} className="min-w-0">
                    <p className="text-sm font-semibold text-white">
                      {column.title}
                    </p>
                    <ul className="mt-2.5 space-y-2 lg:mt-4 lg:space-y-3">
                      {column.links.map((item) => (
                        <li key={`${column.title}-${item.name}`}>
                          <a
                            href={item.href}
                            className="text-sm text-white/70 hover:text-white"
                            {...(item.href.startsWith("http")
                              ? {
                                  target: "_blank",
                                  rel: "noopener noreferrer",
                                }
                              : {})}
                          >
                            {item.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex shrink-0 items-center py-5 text-primary-foreground/20 lg:min-h-0 lg:flex-1 lg:py-10">
                <p
                  className={cn(
                    "font-[family-name:var(--font-landing-serif)]",
                    "flex max-w-full items-center gap-[0.16em] text-[1.65rem] leading-[0.95] font-medium tracking-tight text-primary-foreground/20 sm:text-[clamp(2rem,6vw,3rem)] lg:text-[clamp(4.5rem,9vw,9rem)]",
                  )}
                >
                  <span className="min-w-0">{t("menu.followUs")}</span>
                  <span className="inline-flex size-[1em] shrink-0 items-center justify-center [&_svg]:!size-full">
                    <ArrowDown aria-hidden />
                  </span>
                </p>
              </div>

              <div className="shrink-0">
                <div className="flex flex-wrap items-center gap-5">
                  {SOCIAL.map(({ key, name, href, Icon }) => (
                    <a
                      key={key}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={name}
                      className="text-white/80 hover:text-white"
                    >
                      <Icon className="size-4" />
                    </a>
                  ))}
                </div>

                <div className="mt-5 flex flex-col gap-3 text-sm text-white/70 sm:mt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <WhiteLogo width={36} height={36} />
                    <span className="text-white/80">
                      Deckva © {new Date().getFullYear()}
                    </span>
                  </div>
                  <a
                    href={SOCIAL_LINKS.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/70 hover:text-white"
                  >
                    {t("telegramSupport")}
                  </a>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
