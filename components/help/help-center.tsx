"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { HelpShell } from "@/components/help/help-shell";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { DAILY_GENERATION_LIMIT } from "@/lib/studio/plans";
import { SUPPORT_EMAIL, supportMailto } from "@/lib/support";

const FAQ_IDS = [
  "project",
  "output",
  "edit",
  "credits",
  "formats",
  "watermark",
  "price",
  "where",
  "mobile",
  "commercial",
] as const;

export function HelpCenter() {
  const t = useTranslations("help");
  const tFaq = useTranslations("landing.faq");

  return (
    <HelpShell backHref="/studio">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
        {t("centerTitle")}
      </h1>
      <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
        {t("centerIntro")}
      </p>

      <nav className="mt-6 flex flex-wrap gap-2">
        <Button asChild variant="secondary">
          <Link href="/whats-new">{t("linkWhatsNew")}</Link>
        </Button>
        <Button asChild variant="secondary">
          <a href={supportMailto(t("mailSubject"))}>{t("linkSupport")}</a>
        </Button>
      </nav>

      <section className="mt-10">
        <h2 className="text-[15px] font-semibold text-foreground">
          {t("faqTitle")}
        </h2>
        <Accordion
          type="single"
          collapsible
          defaultValue="project"
          className="mt-3"
        >
          {FAQ_IDS.map((id) => (
            <AccordionItem key={id} value={id} className="border-border/40">
              <AccordionTrigger className="py-3.5 text-left text-[14px] font-normal hover:no-underline">
                {tFaq(`${id}.q`)}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-[14px] leading-relaxed text-muted-foreground">
                {id === "price" || id === "credits"
                  ? tFaq(`${id}.a`, { count: DAILY_GENERATION_LIMIT })
                  : tFaq(`${id}.a`)}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="mt-10 rounded-2xl bg-muted/40 px-4 py-5 sm:px-5">
        <h2 className="text-[15px] font-semibold text-foreground">
          {t("supportTitle")}
        </h2>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
          {t("supportBody")}
        </p>
        <a
          href={supportMailto(t("mailSubject"))}
          className="mt-3 inline-flex text-[14px] font-normal text-foreground underline underline-offset-4 transition-colors hover:text-foreground/80"
        >
          {SUPPORT_EMAIL}
        </a>
      </section>
    </HelpShell>
  );
}
