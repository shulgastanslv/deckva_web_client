"use client";

import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "motion/react";

import {
  landMuted,
  landStackBoard,
  landStackSubtitle,
  landStackTitle,
} from "@/components/landing/landing-shell";
import { ByteDanceLogo, ClaudeLogo, FluxLogo } from "@/components/landing/model-logos";
import { cn } from "@/lib/utils";

const models = [
  { id: "image", name: "FLUX.2 Klein 4B", Logo: FluxLogo },
  { id: "video", name: "Seedance 2.5 Flash", Logo: ByteDanceLogo },
  { id: "carousel", name: "Claude Fable 5.2", Logo: ClaudeLogo },
] as const;

export function ModelsSection() {
  const t = useTranslations("landing.models");
  const reduceMotion = useReducedMotion();
  const reveal = {
    initial: reduceMotion ? false as const : { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.25 },
    transition: { duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] as const },
  };

  return (
    <section
      id="models"
      aria-labelledby="models-title"
      className="mx-auto flex w-full max-w-[1440px] scroll-mt-28 flex-col gap-2 px-3 py-2 sm:gap-3 sm:px-5 sm:py-3"
    >
      <div className={landStackBoard}>
        <motion.h2 {...reveal} id="models-title" className={landStackTitle}>
          {t("title")}
        </motion.h2>
        <div className="mt-12 flex flex-col gap-14 sm:mt-16 sm:gap-20">
          {models.map(({ id, name, Logo }, index) => (
            <motion.article
              key={id}
              {...reveal}
              transition={{ ...reveal.transition, delay: reduceMotion ? 0 : (index + 1) * 0.11 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="mb-1 size-14 text-[#050038] sm:size-16 dark:text-foreground">
                <Logo />
              </div>
              <div>
                <p className="mb-2 text-sm text-[#050038]/60 dark:text-muted-foreground">{t(`${id}.role`)}</p>
                <h3 className={landStackSubtitle}>{name}</h3>
              </div>
              <p className={cn(landMuted, "max-w-[44ch] text-balance")}>
                {t(`${id}.body`)}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
