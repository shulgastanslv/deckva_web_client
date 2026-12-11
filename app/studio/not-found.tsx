import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { MissingPage } from "@/components/status/missing-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common");
  return {
    title: t("pageNotFoundTitle"),
    robots: { index: false, follow: false },
  };
}

export default async function StudioNotFound() {
  const t = await getTranslations("common");
  return (
    <MissingPage
      title={t("pageNotFoundTitle")}
      description={t("pageNotFoundBody")}
      homeHref="/studio"
      homeLabel={t("goToStudio")}
    />
  );
}
