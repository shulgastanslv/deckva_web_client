import type { Metadata } from "next";

import { ogImage } from "@/lib/seo/og";

export const metadata: Metadata = {
  title: "Просмотр карусели",
  description:
    "Публичный просмотр карусели, созданной в Deckva. Листайте слайды и смотрите готовый пост.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Карусель · Deckva",
    description: "Публичный просмотр карусели из студии Deckva.",
    siteName: "Deckva",
    locale: "ru_BY",
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    images: [ogImage],
  },
};

export default function ViewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-background text-foreground antialiased">
      {children}
    </div>
  );
}
