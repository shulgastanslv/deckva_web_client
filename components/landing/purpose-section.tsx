"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { landMuted, landSerif } from "@/components/landing/landing-shell";
import { RevealItem, RevealStagger } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

/** Always-English crawlable compliance copy for Google brand verification. */
const EN_COMPLIANCE = {
  purpose:
    "Deckva is a browser studio for creating, editing, saving, and exporting social carousels (for example Instagram and Threads). Users describe a topic, edit slides on a canvas, manage brand assets, and download PNG, ZIP, or other export formats.",
  googleUse:
    "Google APIs are used only for Google Sign-In (openid, email, profile) and, if the user chooses, read-only Google Drive access to browse and import their own images into the studio. Deckva does not sell Google user data or use it for advertising.",
  section2b:
    "Deckva complies with all applicable law, regulation, and third-party rights (including privacy and data import/export laws). Deckva does not use Google APIs to encourage or promote illegal activity or violation of third-party rights, and will not violate any other terms of service with Google or its affiliates (Google APIs Terms of Service §2.b).",
  ncii:
    "Deckva does not use Google APIs to create, generate, distribute, or process AI-generated non-consensual intimate imagery (AI NCII).",
  limitedUse:
    "Deckva’s use of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.",
} as const;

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
        <p>{t("compliance")}</p>
        <p>{t("ncii")}</p>
        <p>{t("limitedUse")}</p>

        {/* Always English so Google’s crawler finds the required phrases even when the default locale is Russian. */}
        <div
          lang="en"
          className="space-y-3 border-t border-[#050038]/10 pt-5 text-[14px] leading-relaxed text-[#050038]/70 dark:border-border/50 dark:text-muted-foreground"
        >
          <p className="text-[12px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Google API compliance (English)
          </p>
          <p>{EN_COMPLIANCE.purpose}</p>
          <p>{EN_COMPLIANCE.googleUse}</p>
          <p>{EN_COMPLIANCE.section2b}</p>
          <p>{EN_COMPLIANCE.ncii}</p>
          <p>{EN_COMPLIANCE.limitedUse}</p>
        </div>

        <p className="text-[#050038]/55 dark:text-muted-foreground">
          {t.rich("legalLinks", {
            privacy: (chunks) => (
              <Link
                href="/privacy"
                className="underline underline-offset-4 hover:text-foreground"
              >
                {chunks}
              </Link>
            ),
            terms: (chunks) => (
              <Link
                href="/terms"
                className="underline underline-offset-4 hover:text-foreground"
              >
                {chunks}
              </Link>
            ),
            google: (chunks) => (
              <Link
                href="/google-api-compliance"
                className="underline underline-offset-4 hover:text-foreground"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      </RevealItem>
    </RevealStagger>
  );
}
