import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { headers } from "next/headers";
import { getServerSession } from "next-auth";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";

import { authOptions } from "@/app/api/auth/[...nextauth]/auth-options";
import { htmlLang, isAppLocale, ogLocale, type AppLocale } from "@/lib/i18n/config";
import { clientMessagesForPath } from "@/lib/i18n/client-messages";
import { siteIcons } from "@/lib/seo/icons";
import { SITE_URL, ogImage } from "@/lib/seo/og";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  variable: "--font-studio-sans",
  preload: true,
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  const localeRaw = await getLocale();
  const locale: AppLocale = isAppLocale(localeRaw) ? localeRaw : "ru";

  const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  const title = t("titleDefault");
  const description = t("description");
  const ogDescription = t("ogDescription");
  const image = { ...ogImage, alt: t("ogImageAlt") };

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: "Deckva",
    category: "design",
    alternates: { canonical: "/" },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        // No SERP thumbnail; keep og:image for messengers/social.
        "max-image-preview": "none",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    ...(googleVerification
      ? { verification: { google: googleVerification } }
      : {}),
    title: {
      default: title,
      template: t("titleTemplate"),
    },
    description,
    keywords: t("keywords")
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean),
    authors: [{ name: "Deckva", url: SITE_URL }],
    creator: "Deckva",
    publisher: "Deckva",
    referrer: "origin-when-cross-origin",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    icons: siteIcons,
    manifest: "/site.webmanifest",
    openGraph: {
      type: "website",
      locale: ogLocale[locale],
      siteName: "Deckva",
      title: t("ogTitle"),
      description: ogDescription,
      url: SITE_URL,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: t("ogTitle"),
      description: ogDescription,
      images: [image],
    },
    other: {
      "theme-color": "#0a0a0a",
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const localeRaw = await getLocale();
  const locale: AppLocale = isAppLocale(localeRaw) ? localeRaw : "ru";
  const pathname = (await headers()).get("x-deckva-pathname");
  const messages = clientMessagesForPath(pathname, await getMessages());

  return (
    <html
      lang={htmlLang[locale]}
      suppressHydrationWarning
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers session={session}>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
