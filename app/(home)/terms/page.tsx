import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { LegalDocument } from "@/components/legal/legal-document";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dialogs.legal");
  return {
    title: t("termsTitle"),
    description: t("termsIntro"),
    alternates: { canonical: "/terms" },
  };
}

export default function TermsPage() {
  return <LegalDocument kind="terms" />;
}
