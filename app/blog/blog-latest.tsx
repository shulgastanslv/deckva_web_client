"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";

import { ArrowLeftIcon } from "@/components/icons/arrow-left";
import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { Button } from "@/components/ui/button";

export type BlogCard = {
  slug: string;
  cover: string;
  title: string;
  intro: string;
  meta: string;
};

export function BlogLatest({
  items,
  title,
  previousLabel,
  nextLabel,
}: {
  items: BlogCard[];
  title: string;
  previousLabel: string;
  nextLabel: string;
}) {
  const scroller = useRef<HTMLUListElement>(null);

  const move = (direction: number) => {
    const node = scroller.current;
    if (!node) return;
    node.scrollBy({ left: direction * Math.min(node.clientWidth * 0.8, 420), behavior: "smooth" });
  };

  return (
    <section className="mt-16 sm:mt-20">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-[1.75rem] font-bold tracking-tight text-foreground sm:text-[2rem]">{title}</h2>
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon" aria-label={previousLabel} onClick={() => move(-1)}>
            <ArrowLeftIcon className="size-5 stroke-[1.5]" />
          </Button>
          <Button type="button" variant="ghost" size="icon" aria-label={nextLabel} onClick={() => move(1)}>
            <ArrowRightIcon className="size-5 stroke-[1.5]" />
          </Button>
        </div>
      </div>
      <ul
        ref={scroller}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map(({ slug, cover, title: postTitle, intro, meta }) => (
          <li key={slug} className="w-[min(100%,20.5rem)] shrink-0 snap-start sm:w-[22rem]">
            <Link href={`/blog/${slug}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-4">
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <Image
                  src={cover}
                  width={1152}
                  height={768}
                  sizes="352px"
                  alt=""
                  className="size-full object-cover"
                />
              </div>
              <h3 className="mt-4 text-[1.35rem] font-bold leading-[1.2] tracking-tight text-pretty text-foreground">
                {postTitle}
              </h3>
              <p className="mt-2 line-clamp-3 text-[15px] leading-snug text-muted-foreground">{intro}</p>
              <p className="mt-3 text-[13px] text-muted-foreground">{meta}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
