"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "motion/react";

import {
  landMuted,
  landStackBoard,
  landStackSubtitle,
  landStackTitle,
} from "@/components/landing/landing-shell";
import { cn } from "@/lib/utils";

export function McpSection() {
  const t = useTranslations("landing.mcp");
  const reduceMotion = useReducedMotion();
  const reveal = {
    initial: reduceMotion ? (false as const) : { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.25 },
    transition: {
      duration: reduceMotion ? 0 : 0.55,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  };

  return (
    <section
      id="mcp"
      aria-labelledby="mcp-title"
      className="mx-auto flex w-full max-w-[1440px] scroll-mt-28 flex-col gap-2 px-3 py-2 sm:gap-3 sm:px-5 sm:py-3"
    >
      <div className={landStackBoard}>
        <motion.p
          {...reveal}
          className="mb-3 text-sm text-[#050038]/60 dark:text-muted-foreground"
        >
          {t("kicker")}
        </motion.p>
        <motion.h2 {...reveal} id="mcp-title" className={landStackTitle}>
          {t("title")}
        </motion.h2>
        <motion.p
          {...reveal}
          className={cn(landMuted, "mt-4 max-w-[46ch] text-balance")}
        >
          {t("body")}
        </motion.p>
        <motion.div {...reveal} className="mt-6">
          <Link
            href="/help/mcp"
            className="text-[15px] text-foreground underline-offset-4 hover:underline"
          >
            {t("docs")}
          </Link>
        </motion.div>
        <div className="mt-12 grid w-full max-w-3xl gap-10 sm:mt-16 sm:grid-cols-2 sm:gap-12">
          {(["server", "client"] as const).map((key, index) => (
            <motion.article
              key={key}
              {...reveal}
              transition={{
                ...reveal.transition,
                delay: reduceMotion ? 0 : (index + 1) * 0.11,
              }}
              className="flex flex-col items-center gap-2"
            >
              <h3 className={landStackSubtitle}>{t(`${key}.title`)}</h3>
              <p className={cn(landMuted, "max-w-[34ch] text-balance")}>
                {t(`${key}.body`)}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
