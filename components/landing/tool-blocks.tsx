"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

import { Button } from "@/components/ui/button";
import { landIsland, landMuted, landSerif } from "@/components/landing/landing-shell";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const TOOL_IDS = ["article", "photoSplit", "postPack"] as const;

type ToolId = (typeof TOOL_IDS)[number];

type ToolMeta = {
  href: string;
  place: string;
  imageLeft?: boolean;
  src: string;
  width: number;
  height: number;
};

const TOOL_META: Record<ToolId, ToolMeta> = {
  article: {
    href: "/studio",
    place: "tool_article",
    imageLeft: true,
    src: "/landing/tools/write-topic.webp",
    width: 1440,
    height: 1080,
  },
  photoSplit: {
    href: "/studio",
    place: "tool_photo_split",
    src: "/landing/tools/banner-collage.webp",
    width: 1440,
    height: 1080,
  },
  postPack: {
    href: "/studio",
    place: "tool_post_pack",
    imageLeft: true,
    src: "/landing/tools/export.webp",
    width: 1440,
    height: 1080,
  },
};

const easeOut = [0.22, 1, 0.36, 1] as const;

function ToolRow({ id, meta }: { id: ToolId; meta: ToolMeta }) {
  const t = useTranslations("landing.tools");
  const reduceMotion = useReducedMotion();
  const imageLeft = Boolean(meta.imageLeft);
  const portrait = meta.width < meta.height;

  return (
    <div
      className={cn(
        "grid items-center gap-10 py-14 sm:gap-12 sm:py-20 lg:grid-cols-2 lg:gap-20 lg:py-24",
      )}
    >
      <motion.div
        initial={reduceMotion ? false : "hidden"}
        whileInView="show"
        viewport={{ once: true, amount: 0.4, margin: "0px 0px -6% 0px" }}
        variants={{
          hidden: {},
          show: {
            transition: {
              staggerChildren: reduceMotion ? 0 : 0.11,
              delayChildren: reduceMotion ? 0 : 0.04,
            },
          },
        }}
        className={cn("min-w-0", imageLeft ? "lg:order-2" : "lg:order-1")}
      >
        <motion.h3
          variants={{
            hidden: { opacity: 0, y: 22 },
            show: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.6, ease: easeOut },
            },
          }}
          className={cn(
            landSerif,
            "max-w-[15ch] text-[2.15rem] leading-[1.08] sm:text-[2.65rem] lg:text-[2.85rem]",
          )}
        >
          {t(`${id}.title`)}
        </motion.h3>
        <motion.p
          variants={{
            hidden: { opacity: 0, y: 18 },
            show: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.55, ease: easeOut },
            },
          }}
          className={cn(
            landMuted,
            "mt-5 max-w-[36ch] text-[16px] leading-relaxed sm:text-[17px]",
          )}
        >
          {t(`${id}.body`)}
        </motion.p>
        <motion.a
          variants={{
            hidden: { opacity: 0, y: 14 },
            show: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.5, ease: easeOut },
            },
          }}
          href={meta.href}
          onClick={() => trackEvent("landing_cta_click", { place: meta.place })}
          className="mt-7 inline-flex text-[15px] font-medium text-[#050038] transition-opacity hover:opacity-70 dark:text-foreground"
        >
          {t(`${id}.cta`)}
        </motion.a>
      </motion.div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.35, margin: "0px 0px -6% 0px" }}
        transition={{
          duration: reduceMotion ? 0 : 0.65,
          ease: easeOut,
          delay: reduceMotion ? 0 : 0.08,
        }}
        className={cn("min-w-0", imageLeft ? "lg:order-1" : "lg:order-2")}
      >
        <div
          className={cn(
            "relative mx-auto w-full overflow-hidden rounded-2xl bg-[#050038]/[0.03] dark:bg-muted/30",
            portrait
              ? "max-w-[26rem] sm:max-w-[30rem] lg:max-w-[34rem]"
              : "max-w-none",
          )}
          style={{ aspectRatio: `${meta.width} / ${meta.height}` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={meta.src}
            alt={t(`${id}.alt`)}
            width={meta.width}
            height={meta.height}
            className="absolute inset-0 h-full w-full object-cover object-left"
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </div>
      </motion.div>
    </div>
  );
}

/** One long tools board — scroll down, each tool fades in. */
export function ToolBlocks() {
  const t = useTranslations("landing.tools");
  const reduceMotion = useReducedMotion();
  const boardRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: boardRef,
    offset: ["start 80%", "end 60%"],
  });

  const headOpacity = useTransform(
    scrollYProgress,
    [0, 0.12],
    reduceMotion ? [1, 1] : [0.55, 1],
  );

  return (
    <section
      id="tools"
      className="relative mx-auto w-full max-w-[1440px] scroll-mt-42 px-3 sm:px-5"
    >
      <article
        ref={boardRef}
        className={cn(
          landIsland,
          "px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-20",
        )}
      >
        <motion.header style={{ opacity: headOpacity }} className="max-w-2xl">
          <h2
            className={cn(
              landSerif,
              "max-w-[16ch] text-[2.2rem] leading-[1.08] sm:text-[2.75rem] lg:text-[3.1rem]",
            )}
          >
            {t("sectionTitle")}
          </h2>
          <p className={cn(landMuted, "mt-4 max-w-[40ch]")}>{t("lead")}</p>
        </motion.header>

        <div className="mt-10 sm:mt-14">
          {TOOL_IDS.map((id) => (
            <ToolRow key={id} id={id} meta={TOOL_META[id]!} />
          ))}
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: reduceMotion ? 0 : 0.5, ease: easeOut }}
          className="mt-2 flex flex-wrap items-center gap-4 pt-6 sm:mt-4 sm:pt-8"
        >
          <Button
            asChild
            className="h-11 rounded-full bg-[#050038] px-5 text-[14px] font-medium text-white hover:bg-[#050038]/90 dark:bg-foreground dark:text-background"
          >
            <a
              href="/studio"
              onClick={() =>
                trackEvent("landing_cta_click", { place: "tools_footer" })
              }
            >
              {t("footerCta")}
            </a>
          </Button>
          <p className="text-[13px] text-[#050038]/50 dark:text-muted-foreground">
            {t("footerHint")}
          </p>
        </motion.div>
      </article>
    </section>
  );
}
