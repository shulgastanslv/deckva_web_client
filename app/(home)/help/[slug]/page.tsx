import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import { DocsPageView } from "@/components/docs/docs-page";
import { DOC_SLUGS, type DocSlug } from "@/lib/docs/types";
import { getDocCopy, getDocPage, isDocSlug } from "@/lib/docs/pages";
import { isAppLocale, type AppLocale } from "@/lib/i18n/config";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return DOC_SLUGS.filter((slug) => slug !== "overview").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isDocSlug(slug) || slug === "overview") return {};
  const localeRaw = await getLocale();
  const locale: AppLocale = isAppLocale(localeRaw) ? localeRaw : "ru";
  const page = getDocPage(slug);
  if (!page) return {};
  const copy = getDocCopy(page, locale);
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical: `/help/${slug}` },
  };
}

export default async function HelpSlugPage({ params }: Props) {
  const { slug } = await params;
  if (slug === "overview") redirect("/help");
  if (!isDocSlug(slug)) notFound();
  return <DocsPageView slug={slug as DocSlug} />;
}
