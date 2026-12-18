import Image from "next/image";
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

  return (
    <div className="min-h-dvh bg-[var(--wash-2)] text-foreground dark:bg-background">
      <MarketingTopbar />
      <article className="mx-auto max-w-[720px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <p className="text-[11px] font-normal tracking-[0.08em] text-muted-foreground uppercase">
          {post.dateLabel}
        </p>
        <p className="mt-3 text-[13px] font-normal text-muted-foreground">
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
        <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-md bg-muted/40">
          <Image
            src={post.coverImage}
            alt={post.coverAlt}
            fill
            priority
            quality={90}
            sizes="(max-width: 720px) 100vw, 720px"
            className="object-cover"
          />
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
      </article>
    </div>
  );
}
