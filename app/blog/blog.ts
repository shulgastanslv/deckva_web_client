import type { Metadata } from "next";
import { getLocale } from "next-intl/server";

import { defaultLocale, isAppLocale, ogLocale, type AppLocale } from "@/lib/i18n/config";

export async function blogLocale() {
  const locale = await getLocale();
  return isAppLocale(locale) ? locale : defaultLocale;
}

export function formatPostDate(date: string, locale: AppLocale) {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}

export function blogMetadata(
  locale: AppLocale,
  title: string,
  description: string,
  cover: string,
  slug?: string,
): Metadata {
  const url = slug ? `/blog/${slug}` : "/blog";
  const images = [{ url: cover, width: 1152, height: 768 }];
  return {
    title: slug ? title : { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: slug ? "article" : "website",
      siteName: "Deckva",
      locale: ogLocale[locale],
      url,
      title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
