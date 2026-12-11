import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { WhatsNew } from "@/components/help/whats-new";
import { getPublicNewsList } from "@/lib/news/public";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("help");
  return {
    title: t("whatsNewTitle"),
    description: t("whatsNewIntro"),
    alternates: { canonical: "/whats-new" },
    openGraph: {
      title: t("whatsNewTitle"),
      description: t("whatsNewIntro"),
      url: "/whats-new",
    },
  };
}

export default async function WhatsNewPage() {
  let items: Awaited<ReturnType<typeof getPublicNewsList>> = [];
  try {
    items = await getPublicNewsList();
  } catch (err) {
    console.error("whats-new list error:", err);
  }

  return <WhatsNew items={items} />;
}
