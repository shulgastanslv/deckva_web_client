import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { getTranslations } from "next-intl/server";

import { MissingPage } from "@/components/status/missing-page";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  adjustFontFallback: true,
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common");
  return {
    title: t("pageNotFoundTitle"),
    robots: { index: false, follow: false },
  };
}

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <div className={`${manrope.className} min-h-dvh`}>
      <MissingPage
        title={t("pageNotFoundTitle")}
        description={t("pageNotFoundBody")}
        homeHref="/"
        homeLabel={t("goHome")}
        className="bg-land-mist text-land-ink"
      />
    </div>
  );
}
