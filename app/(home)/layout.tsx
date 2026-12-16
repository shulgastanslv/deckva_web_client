import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { getLocale, getTranslations } from "next-intl/server";

import { isAppLocale, ogLocale, type AppLocale } from "@/lib/i18n/config";
import { siteIcons } from "@/lib/seo/icons";
import { SITE_URL, ogImage } from "@/lib/seo/og";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-landing",
  preload: true,
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  const localeRaw = await getLocale();
  const locale: AppLocale = isAppLocale(localeRaw) ? localeRaw : "ru";
  const title = t("titleDefault");
  const description = t("description");
  const ogTitle = t("ogTitle");
  const ogDescription = t("ogDescription");
  const image = { ...ogImage, alt: t("ogImageAlt") };

  return {
    title: { absolute: title },
    description,
    keywords: t("keywords")
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean),
    alternates: { canonical: "/" },
    icons: siteIcons,
    manifest: "/site.webmanifest",
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: SITE_URL,
      siteName: "Deckva",
      locale: ogLocale[locale],
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [image],
    },
  };
}

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${manrope.variable} ${manrope.className} min-h-full bg-land-mist text-land-ink`}
      style={
        {
          "--font-sans":
            "var(--font-landing), ui-sans-serif, system-ui, sans-serif",
        } as CSSProperties
      }
    >
      <link
        rel="preload"
        as="image"
        href="/mockups/iphone-17-pro-silver.webp"
        fetchPriority="high"
      />
      {children}
    </div>
  );
}
