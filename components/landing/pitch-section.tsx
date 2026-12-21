"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

import { cn } from "@/lib/utils";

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
