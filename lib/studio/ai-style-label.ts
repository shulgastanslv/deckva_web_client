const ACRONYMS = new Set([
  "ai",
  "cta",
  "faq",
  "qa",
  "roi",
  "ui",
  "ux",
]);

/** `s_absurd_qa` → `absurd_qa` */
export function normalizeStyleKey(name: string): string {
  return name
    .replace(/^s_/i, "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_");
}

/** Human title case for unknown AI style slugs. */
export function titleCaseStyleLabel(name: string): string {
  const raw = name.replace(/^s_/i, "").replace(/_/g, " ").trim();
  if (!raw) return name;
  return raw
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      // appReviews / appreviews → keep as single Title word unless spaced
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}
