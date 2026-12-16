"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import { FileIcon as File } from "@/components/icons/file";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { landSectionPad, landSerif } from "@/components/landing/landing-shell";
import { cn } from "@/lib/utils";

/** “One prompt in” composer block (after features). */
export function PromptShowcase() {
  const t = useTranslations("landing.promptBlock");

  return (
    <section
      id="prompt"
      className={cn(
        "scroll-mt-28 bg-[#121212] text-white dark:bg-[#0c0c0c]",
        landSectionPad,
      )}
      aria-label={t("aria")}
    >
      <div className="mx-auto flex max-w-[720px] flex-col items-center py-16 sm:py-24">
        <h2
          className={cn(
            landSerif,
            "text-center text-[2.5rem] leading-none tracking-tight text-white sm:text-[3.5rem]",
          )}
        >
          {t("title")}
        </h2>

        <div className="mt-10 w-full rounded-[1.75rem] border border-white/10 bg-[#1a1a1a] p-4 sm:p-5">
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-md bg-white/8 px-2.5 py-1.5 text-[12px] text-white/85">
              <File className="size-3.5 stroke-[1.5] text-white/70" />
              {t("fileLogo")}
            </span>
            <span className="inline-flex items-center gap-2 rounded-md bg-white/8 px-2.5 py-1.5 text-[12px] text-white/85">
              <File className="size-3.5 stroke-[1.5] text-red-400" />
              {t("fileGuide")}
            </span>
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-white/90 sm:text-[16px]">
            {t("prompt")}
          </p>

          <div className="mt-5 flex items-center justify-between">
            <span className="flex size-9 items-center justify-center rounded-md text-white/45">
              <Plus className="size-5 stroke-[1.5]" />
            </span>
            <Link
              href="/studio"
              className="flex size-10 items-center justify-center rounded-full bg-white text-black transition-opacity hover:opacity-90"
              aria-label={t("sendAria")}
            >
              <ArrowUp className="size-5 stroke-[1.5]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
