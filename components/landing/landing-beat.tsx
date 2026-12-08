"use client";

import { useReducedMotion } from "motion/react";

import { TextReveal } from "@/components/shadcn-space/animated-text/animated-text-06";
import { landSerif } from "@/components/landing/landing-shell";
import { cn } from "@/lib/utils";

export function LandingBeat({ text }: { text: string }) {
  const reduce = useReducedMotion();

  return (
    <div className="mx-auto flex min-h-[38vh] w-full max-w-[1440px] items-center justify-center px-6 py-20 sm:min-h-[46vh] sm:py-28">
      <TextReveal
        text={text}
        as="p"
        mode="word"
        y={12}
        blur="6px"
        delay={0.04}
        stagger={0.05}
        duration={0.5}
        once
        initial={reduce ? "visible" : undefined}
        viewport={{ once: true, amount: 0.6 }}
        className={cn(
          landSerif,
          "max-w-[18ch] text-center text-[2.35rem] leading-[1.02] sm:text-5xl md:text-6xl",
        )}
      />
    </div>
  );
}
