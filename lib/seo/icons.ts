import type { Metadata } from "next";

/**
 * Favicon set Google can pick up in SERP (PNG ≥48px + classic .ico).
 * SVG alone is often ignored — that is why search showed a generic globe.
 * Prefer absolute paths via metadataBase from the root layout.
 */
export const siteIcons: NonNullable<Metadata["icons"]> = {
  icon: [
    { url: "/favicon.ico", sizes: "48x48" },
    { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
    { url: "/favicon-192.png", sizes: "192x192", type: "image/png" },
    { url: "/browser.svg", type: "image/svg+xml" },
  ],
  shortcut: [{ url: "/favicon-48.png", type: "image/png", sizes: "48x48" }],
  apple: [
    {
      url: "/apple-touch-icon.png",
      sizes: "180x180",
      type: "image/png",
    },
  ],
  other: [
    {
      rel: "mask-icon",
      url: "/browser.svg",
      color: "#0a0a0a",
    },
  ],
};
