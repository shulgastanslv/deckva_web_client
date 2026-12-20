"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

import { CarouselPrints } from "@/components/landing/carousel-prints";
import {
  landMuted,
  landStackBoard,
  landStackSubtitle,
  landStackTitle,
} from "@/components/landing/landing-shell";
import { LOGO_PATH_BACK, LOGO_PATH_FRONT } from "@/components/logo/logo-paths";
import { carouselSlides } from "@/lib/landing-carousels";
import { cn } from "@/lib/utils";

const steps = ["brief", "copy", "photos", "layout"] as const;
const italySlides = carouselSlides("08-italy");
type Step = (typeof steps)[number];

function StepArt({ step }: { step: Step }) {
  switch (step) {
    case "brief":
      return (
        <>
          <path d="M22 22h56a8 8 0 0 1 8 8v31a8 8 0 0 1-8 8H46L29 82V69h-7a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8Z" fill="white" />
          <g transform="translate(21 31) scale(1.2)" stroke="none">
            <path d={LOGO_PATH_BACK} fill="#a297ff" />
            <path d={LOGO_PATH_FRONT} fill="#5345ee" />
          </g>
          <path d="M56 41h19M56 50h12" />
        </>
      );
    case "copy":
      return (
        <>
          <rect x="23" y="15" width="54" height="70" rx="7" fill="white" />
          <path d="M34 31h20" stroke="#6754ed" strokeWidth="6" />
          <path d="M34 46h32M34 55h26M34 64h30M34 73h18" />
          <path d="M75 7Q77 24 93 26Q77 28 75 45Q73 28 57 26Q73 24 75 7Z" fill="#ffcf57" />
        </>
      );
    case "photos":
      return (
        <>
          <rect x="17" y="20" width="60" height="58" rx="6" fill="#ff956b" transform="rotate(-12 47 49)" />
          <g transform="rotate(7 55 53)">
            <rect x="24" y="24" width="62" height="58" rx="6" fill="white" />
            <rect x="30" y="30" width="50" height="40" rx="3" fill="#b8dcff" />
            <circle cx="65" cy="41" r="6" fill="#ffde65" stroke="none" />
            <path d="M30 58l13-15 14 16 9-8 14 11v8H30Z" fill="#71d6aa" />
          </g>
        </>
      );
    case "layout":
      return (
        <>
          {["#ff996d", "#ffd75e", "#8edabb", "white"].map((color, index) => (
            <g key={color} transform={`rotate(${index * 13 - 19.5} 50 107)`}>
              <rect x="29" y="20" width="42" height="58" rx="5" fill={color} />
              <path d="M36 29h20M36 36h14" />
              <path d="M36 58l10-12 8 8 4-3 6 7v10H36Z" fill="#a69aff" />
            </g>
          ))}
        </>
      );
  }
}

function FlowLink({ mirror }: { mirror: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 64"
      className={cn(
        "my-5 h-12 w-10 text-[#050038]/40 sm:my-7 sm:h-16 dark:text-foreground/50",
        mirror && "-scale-x-100",
      )}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      <motion.path
        d="M15 3C32 20 30 43 15 60"
        variants={{ start: { pathLength: 0 }, end: { pathLength: 1 } }}
        transition={{ delay: 0.2, duration: 0.4 }}
      />
      <motion.path
        d="M14 47L15 60L28 57"
        variants={{ start: { opacity: 0 }, end: { opacity: 1 } }}
        transition={{ delay: 0.5, duration: 0.15 }}
      />
    </svg>
  );
}

export function OrchestratorFlow() {
  const t = useTranslations("landing.models");
  const reduceMotion = useReducedMotion();

  return (
    <article className={landStackBoard}>
      <h2 className={landStackTitle}>{t("orchestrator")}</h2>
      <p className={cn(landMuted, "mt-4 max-w-[48ch] text-balance")}>
        {t("prompt")}
      </p>
      <ol className="mt-9 flex flex-col sm:mt-12">
        {steps.map((step, index) => (
          <motion.li
            key={step}
            initial={reduceMotion ? false : "start"}
            animate={reduceMotion ? "end" : undefined}
            whileInView="end"
            viewport={{ once: true, amount: 0.2 }}
            className="flex flex-col items-center"
          >
            <motion.svg
              aria-hidden
              viewBox="0 0 100 100"
              stroke="#171344"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-20 sm:size-24"
              variants={{ start: { y: 16, opacity: 0 }, end: { y: 0, opacity: 1 } }}
              transition={{ duration: 0.36, ease: "easeOut" }}
            >
              <StepArt step={step} />
            </motion.svg>
            <h3 className={cn(landStackSubtitle, "mt-3")}>{t(`${step}.title`)}</h3>
            <p className={cn(landMuted, "mt-3 max-w-[44ch] text-balance")}>
              {t(`${step}.body`)}
            </p>
            {index < steps.length - 1 && <FlowLink mirror={index % 2 === 1} />}
          </motion.li>
        ))}
      </ol>
    </article>
  );
}
