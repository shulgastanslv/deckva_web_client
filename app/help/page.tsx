import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { HelpCenter } from "@/components/help/help-center";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("help");
  return {
    title: t("centerTitle"),
    description: t("centerIntro"),
    alternates: { canonical: "/help" },
    openGraph: {
      title: t("centerTitle"),
      description: t("centerIntro"),
      url: "/help",
    },
  };
}

export default function HelpPage() {
  return <HelpCenter />;
}
