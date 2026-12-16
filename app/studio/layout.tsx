import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { InfinityCanvasProvider } from "@/context/infinity-canvas";
import { siteIcons } from "@/lib/seo/icons";
import { SITE_URL, ogImage } from "@/lib/seo/og";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  variable: "--font-studio-sans",
  preload: true,
});

export const maxDuration = 420;

export const metadata: Metadata = {
  title: "Studio",
  description: "Infinite canvas editor and PNG export.",
  robots: { index: false, follow: false },
  keywords: ["Deckva", "studio", "canvas editor", "export PNG"],
  authors: [{ name: "Deckva", url: SITE_URL }],
  creator: "Deckva",
  publisher: "Deckva",
  icons: siteIcons,
  openGraph: {
    title: "Deckva Studio",
    description: "Create and edit infinite canvases, then export to PNG.",
    siteName: "Deckva",
    locale: "en_US",
    type: "website",
    url: `${SITE_URL}/studio`,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Deckva Studio",
    description: "Create and edit infinite canvases, then export to PNG.",
    images: [ogImage],
  },
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${inter.variable} ${inter.className} h-dvh font-sans antialiased`}
    >
      <InfinityCanvasProvider>
        {children}
      </InfinityCanvasProvider>
    </div>
  );
}
