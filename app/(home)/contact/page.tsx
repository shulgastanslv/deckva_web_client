import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { MarketingTopbar } from "@/components/landing/marketing-topbar";
import { landSerif } from "@/components/landing/landing-shell";
import { Button } from "@/components/ui/button";
import { SOCIAL_LINKS } from "@/lib/social";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contact");
  return {
    title: t("title"),
    description: t("lead"),
    alternates: { canonical: "/contact" },
  };
}

export default async function ContactPage() {
  const t = await getTranslations("contact");

  return (
    <div className="min-h-dvh bg-[var(--wash-2)] text-foreground dark:bg-background">
      <MarketingTopbar />
      <main className="mx-auto flex max-w-[560px] flex-col px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <h1 className={cn(landSerif, "text-[2.25rem] leading-tight tracking-tight sm:text-[2.75rem]")}>
          {t("title")}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          {t("lead")}
        </p>
        <Button
          asChild
          className="mt-8 h-10 w-fit rounded-md bg-foreground px-4 text-[13px] font-normal text-background hover:bg-foreground/90"
        >
          <a
            href={SOCIAL_LINKS.telegram}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("telegramCta")}
          </a>
        </Button>
      </main>
    </div>
  );
}
