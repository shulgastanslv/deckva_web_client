import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { MarketingTopbar } from "@/components/landing/marketing-topbar";
import { landSerif } from "@/components/landing/landing-shell";
import { BLOG_POSTS, type BlogPostMeta } from "@/lib/blog/posts";
import { cn } from "@/lib/utils";

export async function BlogIndex() {
  const t = await getTranslations("blog");
  const [featured, ...rest] = BLOG_POSTS;
  const category = t("changelog");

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

        {featured ? (
          <FeaturedPost
            post={featured}
            title={t(`posts.${featured.slug}.title`)}
            category={category}
          />
        ) : null}

        {rest.length > 0 ? (
          <ul className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
            {rest.map((post) => (
              <li key={post.slug}>
                <PostCard
                  post={post}
                  title={t(`posts.${post.slug}.title`)}
                  category={category}
                />
              </li>
            ))}
          </ul>
        ) : null}
      </main>
    </div>
  );
}

function FeaturedPost({
  post,
  title,
  category,
}: {
  post: BlogPostMeta;
  title: string;
  category: string;
}) {
  return (
    <Link href={`/blog/${post.slug}`} className="group mt-12 block sm:mt-14">
      <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-muted/40 sm:aspect-[2/1]">
        <Image
          src={post.coverImage}
          alt={post.coverAlt}
          fill
          priority
          quality={90}
          sizes="(max-width: 1100px) 100vw, 1100px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <p className="text-[11px] font-normal tracking-[0.1em] text-muted-foreground uppercase">
          {post.dateLabel}
        </p>
        <span className="rounded-md px-2.5 py-1 text-[10px] font-normal tracking-[0.08em] text-foreground/80 uppercase ring-1 ring-foreground/25">
          {category}
        </span>
      </div>
      <h2
        className={cn(
          landSerif,
          "mt-4 max-w-3xl text-[1.85rem] leading-[1.15] tracking-tight transition-colors group-hover:text-foreground/70 sm:text-[2.5rem]",
        )}
      >
        {title}
      </h2>
    </Link>
  );
}

function PostCard({
  post,
  title,
  category,
}: {
  post: BlogPostMeta;
  title: string;
  category: string;
}) {
  return (
    <Link href={`/blog/${post.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-muted/40">
        <Image
          src={post.coverImage}
          alt={post.coverAlt}
          fill
          quality={90}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <p className="text-[11px] font-normal tracking-[0.1em] text-muted-foreground uppercase">
          {post.dateLabel}
        </p>
        <span className="rounded-md px-2 py-0.5 text-[10px] font-normal tracking-[0.08em] text-foreground/70 uppercase ring-1 ring-foreground/20">
          {category}
        </span>
      </div>
      <h2
        className={cn(
          landSerif,
          "mt-2.5 text-[1.25rem] leading-[1.25] tracking-tight transition-colors group-hover:text-foreground/70 sm:text-[1.4rem]",
        )}
      >
        {title}
      </h2>
    </Link>
  );
}
