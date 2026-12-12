import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo/og";

/**
 * Public marketing URLs only.
 * Studio / admin / invite / view stay out — they are noindex or auth-gated.
 *
 * Priorities follow search intent for carousel tools:
 * home (generator) first, legal pages last.
 */
const PUBLIC_PATHS: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/help", changeFrequency: "weekly", priority: 0.7 },
  { path: "/whats-new", changeFrequency: "weekly", priority: 0.6 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.2 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return PUBLIC_PATHS.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path || "/"}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
