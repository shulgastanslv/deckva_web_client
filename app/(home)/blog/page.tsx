import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { BlogIndex } from "@/components/blog/blog-index";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("blog");
  return {
    title: t("title"),
    description: t("lead"),
    alternates: { canonical: "/blog" },
  };
}

export default function BlogPage() {
  return <BlogIndex />;
}
