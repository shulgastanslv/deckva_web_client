"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { landMuted, landSerif } from "@/components/landing/landing-shell";
import { RevealItem, RevealStagger } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

export function PurposeSection() {
  const t = useTranslations("landing.purpose");

  return (
    <RevealStagger
      stagger={0.08}
      className="mx-auto grid w-full max-w-[960px] gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16"
    >
      <RevealItem soft>
        <p className="text-[12px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          {t("eyebrow")}
        </p>
        <h2
          className={cn(
            landSerif,
            "mt-3 text-[2.5rem] leading-[1.05] sm:text-5xl",
          )}
        >
          {t("title")}
        </h2>
        <p className={cn(landMuted, "mt-4 max-w-sm")}>{t("sub")}</p>
      </RevealItem>

      <RevealItem className="space-y-5 text-[15px] leading-relaxed text-[#050038]/80 dark:text-foreground/80">
        <p>{t("purpose")}</p>
        <p>{t("googleApis")}</p>
        <p>{t("ncii")}</p>
        <p className="text-[#050038]/55 dark:text-muted-foreground">
          {t.rich("legalLinks", {
            privacy: (chunks) => (
              <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground">
                {chunks}
              </Link>
            ),
            terms: (chunks) => (
              <Link href="/terms" className="underline underline-offset-4 hover:text-foreground">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </RevealItem>
    </RevealStagger>
  );
}
