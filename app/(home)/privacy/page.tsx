import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { LegalDocument } from "@/components/legal/legal-document";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dialogs.legal");
  return {
    title: t("privacyTitle"),
    description: t("privacyIntro"),
    alternates: { canonical: "/privacy" },
  };
}

export default function PrivacyPage() {
  return <LegalDocument kind="privacy" />;
}
