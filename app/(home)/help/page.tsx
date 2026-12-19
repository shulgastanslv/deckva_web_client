import type { Metadata } from "next";
import { getLocale } from "next-intl/server";

import { DocsPageView } from "@/components/docs/docs-page";
import { getDocCopy, getDocPage } from "@/lib/docs/pages";
import { isAppLocale, type AppLocale } from "@/lib/i18n/config";

export async function generateMetadata(): Promise<Metadata> {
  const localeRaw = await getLocale();
  const locale: AppLocale = isAppLocale(localeRaw) ? localeRaw : "ru";
  const page = getDocPage("overview");
  const copy = page ? getDocCopy(page, locale) : null;
  return {
    title: copy?.title ?? "Docs",
    description: copy?.description,
    alternates: { canonical: "/help" },
  };
}

export default function HelpPage() {
  return <DocsPageView slug="overview" />;
}
