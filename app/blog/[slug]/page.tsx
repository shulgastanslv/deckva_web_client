import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { ArrowLeftIcon } from "@/components/icons/arrow-left";
import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { Button } from "@/components/ui/button";
import { posts } from "@/lib/blog/posts";
import { blogLocale, blogMetadata, formatPostDate } from "../blog";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

async function getArticle(params: Props["params"]) {
  const [{ slug }, locale] = await Promise.all([params, blogLocale()]);
  const post = posts.find((item) => item.slug === slug);
  if (!post) notFound();
  return { ...post.copy[locale], locale, slug, cover: post.cover, published: post.published };
}

export async function generateMetadata({ params }: Props) {
  const { locale, title, intro, cover, slug } = await getArticle(params);
  return blogMetadata(locale, title, intro, cover, slug);
}

export default async function BlogArticlePage({ params }: Props) {
  const [{ locale, title, intro, cover, published, sections }, t] = await Promise.all([
    getArticle(params),
    getTranslations("blog"),
  ]);

  return (
    <article className="pt-8 pb-6 sm:pt-10">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-5 stroke-[1.5]" />
        {t("allPosts")}
      </Link>
      <time dateTime={published} className="mt-6 block text-[13px] text-muted-foreground">
        {formatPostDate(published, locale)}
      </time>
      <h1 className="mt-3 max-w-4xl text-[2rem] font-bold leading-[1.08] tracking-tight text-pretty text-foreground sm:text-[2.75rem]">
        {title}
      </h1>
      <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-muted-foreground">{intro}</p>
      <Image
        src={cover}
        alt=""
        width={1152}
        height={768}
        sizes="(min-width: 1200px) 1136px, 100vw"
        loading="eager"
        className="mt-8 w-full bg-muted"
      />
      <div className="mx-auto mt-10 max-w-2xl space-y-8">
        {sections.map(([heading, text]) => (
          <section key={heading}>
            <h2 className="text-[1.35rem] font-bold tracking-tight text-foreground">{heading}</h2>
            <p className="mt-2.5 text-[16px] leading-[1.7] text-foreground/80">{text}</p>
          </section>
        ))}
        <footer className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <Link href="/blog" className="text-[13px] text-muted-foreground hover:text-foreground">
            {t("allPosts")}
          </Link>
          <Button asChild>
            <Link href="/studio">
              {t("ctaButton")}
              <ArrowRightIcon className="size-5 stroke-[1.5]" />
            </Link>
          </Button>
        </footer>
      </div>
    </article>
  );
}
