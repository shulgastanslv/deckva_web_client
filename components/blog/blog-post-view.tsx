import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { MarketingTopbar } from "@/components/landing/marketing-topbar";
import { landSerif } from "@/components/landing/landing-shell";
import type { BlogPostMeta } from "@/lib/blog/posts";
import { cn } from "@/lib/utils";

export async function BlogPostView({ post }: { post: BlogPostMeta }) {
  const t = await getTranslations("blog");
  const title = t(`posts.${post.slug}.title`);
  const body = t(`posts.${post.slug}.body`);
  const hero = t(`posts.${post.slug}.hero`);

  return (
    <div className="min-h-dvh bg-[var(--wash-2)] text-foreground dark:bg-background">
      <MarketingTopbar />
      <article className="mx-auto max-w-[1100px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <div className="grid gap-8 lg:grid-cols-[7.5rem_minmax(0,36rem)] lg:justify-center lg:gap-x-14">
          <p className="pt-1 text-[11px] font-normal tracking-[0.08em] text-muted-foreground uppercase lg:text-right">
            {post.dateLabel}
          </p>
          <div className="min-w-0">
            <p className="text-[13px] font-normal text-muted-foreground">
              {t("changelog")}
            </p>
            <h1
              className={cn(
                landSerif,
                "mt-3 text-[2rem] leading-[1.15] tracking-tight sm:text-[2.65rem]",
              )}
            >
              {title}
            </h1>
            <div
              className={cn(
                "mt-8 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl px-8",
                post.heroTone,
              )}
            >
              <p
                className={cn(
                  landSerif,
                  "max-w-[14ch] text-center text-[2rem] leading-[1.05] tracking-tight text-foreground/90 sm:text-[2.75rem]",
                )}
              >
                {hero}
              </p>
            </div>
            <div className="mt-8 space-y-4 text-[15px] leading-relaxed text-foreground/80 sm:text-[16px]">
              {body.split("\n\n").map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
            <Link
              href="/blog"
              className="mt-12 inline-flex text-[13px] font-normal text-muted-foreground hover:text-foreground"
            >
              ← {t("allPosts")}
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
