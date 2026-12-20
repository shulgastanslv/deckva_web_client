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

import { landMuted, landStackBoard, landStackTitle } from "@/components/landing/landing-shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import voiceArt from "@/public/landing/art/pitch-voice.webp";
import libraryArt from "@/public/landing/art/community.webp";
import referenceArt from "@/public/landing/art/pitch-reference.webp";

const PITCH_IDS = ["voice", "library", "community"] as const;

type PitchId = (typeof PITCH_IDS)[number];

const PITCH_ART = { voice: voiceArt, library: libraryArt, community: referenceArt };

const easeOut = [0.18, 1, 0.36, 1] as const;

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
    <motion.span style={{ opacity: fade }}>
      {word}{" "}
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
      {reduce ? text : words.map((word, index) => {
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
    <h2 ref={ref} className={className}>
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
    </h2>
  );
}

function PitchCopy({ id }: { id: PitchId }) {
  const t = useTranslations("landing.pitch");
  const reduceMotion = useReducedMotion();

  return (
    <header className="flex flex-col items-center gap-4 text-center text-balance">
      <ScrollFillTitle text={t(`${id}.title`)} className={landStackTitle} />
      <motion.p
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: reduceMotion ? 0 : 0.5, ease: easeOut }}
        className={cn(landMuted, "max-w-[52ch]")}
      >
        {t(`${id}.body`)}
      </motion.p>
    </header>
  );
}

function PitchVisual({ id }: { id: PitchId }) {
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
      className="w-full max-w-[44rem]"
    >
      <Image
        src={PITCH_ART[id]}
        alt={t(`${id}.alt`)}
        sizes="(max-width: 768px) 92vw, 704px"
        className="h-auto w-full rounded-3xl"
        placeholder="blur"
        draggable={false}
      />
    </motion.div>
  );
}

export function PitchSection() {
  const t = useTranslations("landing.pitch");

  return (
    <section
      id="pitch"
      className="relative mx-auto w-full max-w-[1440px] scroll-mt-42 px-3 sm:px-5 mt-4 mb-4"
    >
      <article className={cn(landStackBoard, "gap-20 sm:gap-28 lg:gap-32")}>
        {PITCH_IDS.map((id) => (
          <div key={id} className="flex w-full flex-col items-center gap-8 sm:gap-10">
            <PitchCopy id={id} />
            <PitchVisual id={id} />
            {id === "community" && (
              <Button
                asChild
                className="rounded-md bg-[#050038] px-5 text-white hover:bg-[#050038]/90 dark:bg-foreground dark:text-background"
              >
                <a href="/studio">{t("community.cta")}</a>
              </Button>
            )}
          </div>
        ))}
      </article>
    </section>
  );
}
