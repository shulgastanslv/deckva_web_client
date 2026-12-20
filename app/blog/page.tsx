import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { posts } from "@/lib/blog/posts";
import { blogLocale, blogMetadata, formatPostDate } from "./blog";
import { BlogLatest } from "./blog-latest";

const [featured, ...articles] = posts;

export async function generateMetadata() {
  const [locale, t] = await Promise.all([blogLocale(), getTranslations("blog")]);
  return blogMetadata(locale, t("title"), t("lead"), featured.cover);
}

export default async function BlogPage() {
  const [locale, t] = await Promise.all([blogLocale(), getTranslations("blog")]);
  const featuredCopy = featured.copy[locale];

  return (
    <div className="pt-8 pb-6 sm:pt-10">
      <Link
        href={`/blog/${featured.slug}`}
        className="grid items-center gap-8 focus-visible:outline-2 focus-visible:outline-offset-4 lg:grid-cols-2 lg:gap-12"
      >
        <div className="aspect-[4/3] overflow-hidden bg-muted">
          <Image
            src={featured.cover}
            width={1152}
            height={768}
            sizes="(min-width: 1024px) 560px, 100vw"
            loading="eager"
            fetchPriority="high"
            alt=""
            className="size-full object-cover"
          />
        </div>
        <div className="min-w-0 lg:py-4">
          <time dateTime={featured.published} className="text-[13px] text-muted-foreground">
            {formatPostDate(featured.published, locale)}
          </time>
          <h1 className="mt-3 text-[2rem] font-bold leading-[1.08] tracking-tight text-pretty text-foreground sm:text-[2.75rem] lg:text-[3.15rem]">
            {featuredCopy.title}
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-muted-foreground sm:text-[18px]">
            {featuredCopy.intro}
          </p>
          <p className="mt-5 text-[13px] text-muted-foreground">{t("guide")}</p>
        </div>
      </Link>

      <BlogLatest
        title={t("latest")}
        previousLabel={t("previous")}
        nextLabel={t("next")}
        items={articles.map(({ slug, cover, published, copy }) => ({
          slug,
          cover,
          title: copy[locale].title,
          intro: copy[locale].intro,
          meta: `${t("guide")}  ${formatPostDate(published, locale)}`,
        }))}
      />
    </div>
  );
}
