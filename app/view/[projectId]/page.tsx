import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { getPublicCarousel } from "@/actions/projects";
import { CarouselView } from "@/components/studio/carousel-view";
import { MissingPage } from "@/components/status/missing-page";

export const metadata: Metadata = {
  title: "Карусель",
  description: "Публичная карусель, созданная в Deckva.",
};

export default async function ViewPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const result = await getPublicCarousel(projectId);

  if (!result.success) {
    const t = await getTranslations("common");
    return (
      <MissingPage
        title={t("projectNotFoundTitle")}
        description={t("projectNotFoundBody")}
        homeHref="/"
        homeLabel={t("goHome")}
      />
    );
  }

  return (
    <CarouselView
      title={result.title}
      aspectRatio={result.aspectRatio}
      slides={result.slides}
    />
  );
}
