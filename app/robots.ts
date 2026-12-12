import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo/og";

/**
 * Crawl public marketing pages; keep app surfaces out of the index.
 * Trailing-slash prefixes match Google’s prefix rules for /studio, /admin, etc.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/help", "/whats-new", "/privacy", "/terms"],
        disallow: [
          "/studio",
          "/studio/",
          "/admin",
          "/admin/",
          "/agent",
          "/agent/",
          "/api/",
          "/invite/",
        ],
      },
      {
        userAgent: "Googlebot",
        allow: ["/", "/help", "/whats-new", "/privacy", "/terms"],
        disallow: [
          "/studio",
          "/studio/",
          "/admin",
          "/admin/",
          "/agent",
          "/agent/",
          "/api/",
          "/invite/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
