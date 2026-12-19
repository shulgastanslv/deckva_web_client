import { docHref } from "@/lib/docs/pages";
import type { DocSlug } from "@/lib/docs/types";

export type DocsNavItem = {
  slug: DocSlug;
  href: string;
  title: string;
};

export type DocsTocItem = {
  id: string;
  text: string;
};

export function docsNavFromPages(
  pages: Array<{ slug: DocSlug; title: string }>,
): DocsNavItem[] {
  return pages.map((page) => ({
    slug: page.slug,
    href: docHref(page.slug),
    title: page.title,
  }));
}
