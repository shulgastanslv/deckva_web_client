"use client";

import { useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

import { landMuted, landSerif } from "@/components/landing/landing-shell";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const PITCH_IDS = ["generate", "figma", "community"] as const;

type PitchId = (typeof PITCH_IDS)[number];

type PitchMeta = {
  src: string;
  width: number;
  height: number;
  reverse?: boolean;
  /** Full-width shot under the copy (native 16:9 community UI). */
  full?: boolean;
  /** Wider image column + larger sizes for dense UI shots. */
  large?: boolean;
  cta?: "studio" | "community";
};

/** Keep width/height equal to the file so next/image reserves the real ratio. */
const PITCH_META: Record<PitchId, PitchMeta> = {
  generate: {
    src: "/landing/gen.png",
    width: 1600,
    height: 1314,
    large: true,
  },
  figma: {
    src: "/landing/figma_dialog.webp",
    width: 1440,
    height: 1080,
    reverse: true,
  },
  community: {
    src: "/landing/commun.webp",
    width: 1920,
    height: 1080,
    large: true,
    cta: "community",
  },
};

const easeOut = [0.18, 1, 0.36, 1] as const;

/** White board in light, liquid glass in dark — same radius as other islands. */
export const pitchBoard = cn(
  "rounded-4xl bg-white",
  "dark:bg-[rgba(20,20,20,0.72)] dark:backdrop-blur-[28px] dark:saturate-[1.6]",
  "dark:[-webkit-backdrop-filter:blur(28px)_saturate(1.6)]",
);

function FillWord({
  word,
  progress,
  range,
  reduce,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  reduce: boolean | null;
}) {
  const raw = useTransform(
    progress,
    [range[0], range[1]],
    reduce ? [1, 1] : [0, 1],
  );
  const opacity = useSpring(raw, {
    stiffness: reduce ? 500 : 120,
    damping: reduce ? 40 : 28,
    mass: 0.35,
  });

  // One text node only — dual absolute layers were duplicated in paint/selection.
  const fade = useTransform(
    opacity,
    [0, 1],
    reduce ? [1, 1] : [0.22, 1],
  );

  return (
    <motion.span
      style={{ opacity: fade }}
      className="mr-[0.3em] inline-block text-[#050038] dark:text-white"
    >
      {word}
    </motion.span>
  );
}

/**
 * Text fills word-by-word while the block scrolls through the viewport.
 * Dim base stays; full color fades in via opacity.
 */
export function ScrollFillCopy({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.trim().split(/\s+/);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.55"],
  });

  return (
    <p ref={ref} className={cn("py-16 sm:py-24 lg:py-28", className)}>
      {words.map((word, index) => {
        const start = index / words.length;
        const end = Math.min(1, (index + 1.5) / words.length);
        return (
          <FillWord
            key={`${word}-${index}`}
            word={word}
            progress={scrollYProgress}
            range={[start, end]}
            reduce={reduce}
          />
        );
      })}
    </p>
  );
}

export function ScrollFillTitle({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLHeadingElement>(null);
  const words = text.trim().split(/\s+/);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "end 0.55"],
  });

  return (
    <h3 ref={ref} className={className}>
      {words.map((word, index) => {
        const start = index / words.length;
        const end = Math.min(1, (index + 1.5) / words.length);
        return (
          <FillWord
            key={`${word}-${index}`}
            word={word}
            progress={scrollYProgress}
            range={[start, end]}
            reduce={reduce}
          />
        );
      })}
    </h3>
  );
}

function PitchCopy({ id, meta }: { id: PitchId; meta: PitchMeta }) {
  const t = useTranslations("landing.pitch");
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.35, margin: "0px 0px -6% 0px" }}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: reduceMotion ? 0 : 0.12,
            delayChildren: reduceMotion ? 0 : 0.04,
          },
        },
      }}
      className={cn(
        "min-w-0",
        meta.full ? "max-w-xl" : meta.reverse ? "lg:order-2" : "lg:order-1",
      )}
    >
      <ScrollFillTitle
        text={t(`${id}.title`)}
        className={cn(
          landSerif,
          "max-w-[14ch] text-[2rem] leading-[1.08] sm:text-[2.45rem] lg:text-[2.7rem]",
        )}
      />

      <motion.p
        variants={{
          hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
          show: {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            transition: { duration: 0.55, ease: easeOut },
          },
        }}
        className={cn(
          landMuted,
          "mt-4 max-w-[36ch] text-[16px] leading-relaxed sm:text-[17px]",
        )}
      >
        {t(`${id}.body`)}
      </motion.p>

      {meta.cta ? (
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 14 },
            show: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.5, ease: easeOut },
            },
          }}
          className="mt-7"
        >
          <Button
            asChild
            className="h-11 rounded-full bg-[#050038] px-5 text-[14px] font-medium text-white hover:bg-[#050038]/90 dark:bg-foreground dark:text-background"
          >
            <a
              href={meta.cta === "community" ? "/studio/community" : "/studio"}
              onClick={() =>
                trackEvent("landing_cta_click", {
                  place:
                    meta.cta === "community"
                      ? "pitch_community"
                      : "pitch_studio",
                })
              }
            >
              {t(`${id}.cta`)}
            </a>
          </Button>
        </motion.div>
      ) : null}
    </motion.div>
  );
}

function PitchVisual({
  id,
  meta,
  className,
}: {
  id: PitchId;
  meta: PitchMeta;
  className?: string;
}) {
  const t = useTranslations("landing.pitch");
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.35, margin: "0px 0px -6% 0px" }}
      transition={{
        duration: reduceMotion ? 0 : 0.65,
        ease: easeOut,
        delay: reduceMotion ? 0 : 0.08,
      }}
      className={cn("min-w-0", className)}
    >
      <Image
        src={meta.src}
        alt={t(`${id}.alt`)}
        width={meta.width}
        height={meta.height}
        quality={100}
        sizes={
          meta.full
            ? "(max-width: 1024px) 94vw, min(92vw, 1360px)"
            : meta.large
              ? "(max-width: 1024px) 94vw, min(56vw, 52rem)"
              : "(max-width: 1024px) 92vw, 40rem"
        }
        className={cn(
          "h-auto w-full rounded-3xl",
          meta.large && "bg-[#f4f4f5] dark:bg-[#f4f4f5]",
        )}
      />
    </motion.div>
  );
}

function PitchRow({ id, meta }: { id: PitchId; meta: PitchMeta }) {
  if (meta.full) {
    return (
      <div className="flex flex-col gap-10 py-12 sm:gap-12 sm:py-16 lg:gap-14 lg:py-20">
        <PitchCopy id={id} meta={meta} />
        <PitchVisual id={id} meta={meta} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid items-center gap-10 py-12 sm:gap-12 sm:py-16 lg:gap-16 lg:py-20",
        meta.large
          ? "lg:grid-cols-[0.85fr_1.25fr] xl:gap-20"
          : "lg:grid-cols-2",
      )}
    >
      <PitchCopy id={id} meta={meta} />
      <PitchVisual
        id={id}
        meta={meta}
        className={meta.reverse ? "lg:order-1" : "lg:order-2"}
      />
    </div>
  );
}

/** One board: scroll reveal + three product story rows. */
export function PitchSection() {
  const t = useTranslations("landing.pitch");

  return (
    <section
      id="pitch"
      className="relative mx-auto w-full max-w-[1440px] scroll-mt-42 px-3 sm:px-5"
    >
      <article
        className={cn(
          pitchBoard,
          "px-6 pb-8 sm:px-10 sm:pb-12 lg:px-14 lg:pb-16",
        )}
      >
        <ScrollFillCopy
          text={t("reveal")}
          className={cn(
            landSerif,
            "mx-auto max-w-[18ch] text-center text-[2.15rem] leading-[1.18] sm:max-w-[20ch] sm:text-[2.75rem] lg:max-w-[22ch] lg:text-[3.35rem]",
          )}
        />

        <div>
          {PITCH_IDS.map((id) => (
            <PitchRow key={id} id={id} meta={PITCH_META[id]} />
          ))}
        </div>
      </article>
    </section>
  );
}
