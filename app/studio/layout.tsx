import type { CSSProperties } from "react";
import type { Metadata } from "next";

import { ImpersonationBanner } from "@/components/admin/impersonation-banner";
import { InfinityCanvasProvider } from "@/context/infinity-canvas";
import { siteIcons } from "@/lib/seo/icons";
import { SITE_URL, ogImage } from "@/lib/seo/og";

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
      className="h-dvh font-sans antialiased"
      style={
        {
          "--font-sans":
            "var(--font-studio-sans), ui-sans-serif, system-ui, sans-serif",
        } as CSSProperties
      }
    >
      <ImpersonationBanner />
      <InfinityCanvasProvider>{children}</InfinityCanvasProvider>
    </div>
  );
}
