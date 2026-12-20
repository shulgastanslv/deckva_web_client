"use client";

import { useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

import { Button } from "@/components/ui/button";
import { landIsland, landMuted, landSerif } from "@/components/landing/landing-shell";
import { cn } from "@/lib/utils";
import carouselArt from "@/public/landing/art/carousel-examples.webp";
import imageArt from "@/public/landing/art/image.webp";
import videoArt from "@/public/landing/art/video.webp";

const TOOL_IDS = ["carousel", "image", "video"] as const;
const TOOL_ART = { carousel: carouselArt, image: imageArt, video: videoArt };

type ToolId = (typeof TOOL_IDS)[number];

const easeOut = [0.22, 1, 0.36, 1] as const;

function ToolRow({ id }: { id: ToolId }) {
  const t = useTranslations("landing.tools");
  const reduceMotion = useReducedMotion();
  const imageLeft = id !== "image";

  return (
    <div className="grid items-center gap-10 py-10 sm:gap-12 sm:py-12 lg:grid-cols-2 lg:gap-20 lg:py-14">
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
          href="/studio"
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
        <Image
          src={TOOL_ART[id]}
          alt={t(`${id}.alt`)}
          sizes="(max-width: 1023px) 92vw, (max-width: 1440px) 44vw, 604px"
          className="h-auto w-full rounded-3xl"
          placeholder="blur"
          draggable={false}
        />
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
            <ToolRow key={id} id={id} />
          ))}
        </div>
      </article>
    </section>
  );
}
