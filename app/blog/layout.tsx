import type { ReactNode } from "react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { posts } from "@/lib/blog/posts";
import { SOCIAL_LINKS } from "@/lib/social";
import { blogLocale } from "./blog";
import { BlogHeader } from "./blog-header";

async function BlogFooter() {
  const t = await getTranslations();
  const columns = [
    {
      heading: t("blog.footerProduct"),
      links: [
        { label: t("landing.nav.seeIt"), href: "/studio" },
        { label: t("docs.docs"), href: "/help" },
        { label: t("landing.chrome.blog"), href: "/blog" },
      ],
    },
    {
      heading: t("blog.footerLegal"),
      links: [
        { label: t("common.terms"), href: "/terms" },
        { label: t("common.privacy"), href: "/privacy" },
      ],
    },
    {
      heading: t("landing.menu.findUs"),
      links: [
        { label: "Telegram", href: SOCIAL_LINKS.telegram },
        { label: "Instagram", href: SOCIAL_LINKS.instagram },
        { label: "Threads", href: SOCIAL_LINKS.threads },
      ],
    },
  ];

  return (
    <footer className="mt-16 bg-foreground py-12 text-background sm:mt-20">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-12">
          {columns.map(({ heading, links }) => (
            <div key={heading} className="min-w-0 text-[14px]">
              <h2 className="mb-4 text-background/55">{heading}</h2>
              <ul className="space-y-2.5">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href} className="hover:underline hover:underline-offset-4">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-12 text-[13px] text-background/55">
          © {new Date().getFullYear()} Deckva
        </p>
      </div>
    </footer>
  );
}

export default async function BlogLayout({ children }: { children: ReactNode }) {
  const locale = await blogLocale();
  const searchItems = posts.map(({ slug, cover, copy }) => {
    const { title, intro, sections } = copy[locale];
    return { slug, cover, title, text: [title, intro, ...sections.flat()].join(" ") };
  });

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <BlogHeader items={searchItems} />
      <main className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">{children}</main>
      <BlogFooter />
    </div>
  );
}
