import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { MarketingTopbar } from "@/components/landing/marketing-topbar";
import { landSerif } from "@/components/landing/landing-shell";
import { SOCIAL_LINKS } from "@/lib/social";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("help");
  return {
    title: t("centerTitle"),
    description: t("centerIntro"),
    alternates: { canonical: "/help" },
  };
}

export default async function HelpPage() {
  const t = await getTranslations("help");
  const highlights = ["studioHome", "templates", "helpFab"] as const;

  return (
    <div className="min-h-dvh bg-[var(--wash-2)] text-foreground dark:bg-background">
      <MarketingTopbar />
      <main className="mx-auto max-w-[720px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <h1 className={cn(landSerif, "text-[2.25rem] leading-tight tracking-tight sm:text-[2.75rem]")}>
          {t("centerTitle")}
        </h1>
        <p className="mt-3 text-[15px] text-muted-foreground">{t("centerIntro")}</p>

        <ul className="mt-12 space-y-8">
          {highlights.map((id) => (
            <li key={id}>
              <h2 className="text-[17px] font-semibold tracking-tight">
                {t(`highlights.${id}.title`)}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-foreground/80">
                {t(`highlights.${id}.body`)}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-14 flex flex-col gap-3 text-[14px]">
          <Link href="/blog" className="text-foreground underline-offset-4 hover:underline">
            {t("linkWhatsNew")}
          </Link>
          <a
            href={SOCIAL_LINKS.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline-offset-4 hover:underline"
          >
            {t("linkSupport")}
          </a>
        </div>
      </main>
    </div>
  );
}
