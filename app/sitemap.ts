import type { MetadataRoute } from "next";

import { posts } from "@/lib/blog/posts";
import { DOC_PAGES, docHref } from "@/lib/docs/pages";
import { SITE_URL } from "@/lib/seo/og";

const PUBLIC_PATHS: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/help", changeFrequency: "weekly", priority: 0.7 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.4 },
  { path: "/terms", changeFrequency: "monthly", priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const pages = PUBLIC_PATHS.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path || "/"}`,
    lastModified,
    changeFrequency,
    priority,
  }));

  const docs = DOC_PAGES.filter((page) => page.slug !== "overview").map(
    (page) => ({
      url: `${SITE_URL}${docHref(page.slug)}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }),
  );

  const articles = posts.map(({ slug, published }) => ({
    url: `${SITE_URL}/blog/${slug}`,
    lastModified: published,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...pages, ...docs, ...articles];
}
