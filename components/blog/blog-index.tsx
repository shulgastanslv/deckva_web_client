import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { MarketingTopbar } from "@/components/landing/marketing-topbar";
import { landSerif } from "@/components/landing/landing-shell";
import { BLOG_POSTS } from "@/lib/blog/posts";
import { cn } from "@/lib/utils";

export async function BlogIndex() {
  const t = await getTranslations("blog");

  return (
    <div className="min-h-dvh bg-[var(--wash-2)] text-foreground dark:bg-background">
      <MarketingTopbar />
      <main className="mx-auto max-w-[1100px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <h1
          className={cn(
            landSerif,
            "text-[2.5rem] leading-none tracking-tight sm:text-[3.25rem]",
          )}
        >
          {t("title")}
        </h1>
        <p className="mt-3 max-w-xl text-[15px] text-muted-foreground">
          {t("lead")}
        </p>

        <ul className="mt-14 space-y-0">
          {BLOG_POSTS.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="group grid gap-3 border-t border-border/50 py-8 lg:grid-cols-[7.5rem_minmax(0,1fr)] lg:gap-x-14"
              >
                <p className="pt-1 text-[11px] font-normal tracking-[0.08em] text-muted-foreground uppercase lg:text-right">
                  {post.dateLabel}
                </p>
                <div className="min-w-0">
                  <p className="text-[13px] font-normal text-muted-foreground">
                    {t("changelog")}
                  </p>
                  <h2
                    className={cn(
                      landSerif,
                      "mt-2 text-[1.55rem] leading-[1.2] tracking-tight transition-colors group-hover:text-foreground/70 sm:text-[1.85rem]",
                    )}
                  >
                    {t(`posts.${post.slug}.title`)}
                  </h2>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
