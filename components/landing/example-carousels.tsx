"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

import { ScrollingGallery } from "@/components/dimaac/scrolling-gallery";
import { ChevronLeftIcon } from "@/components/icons/chevron-left";
import { ChevronRightIcon } from "@/components/icons/chevron-right";
import { XIcon } from "@/components/icons/x";
import { landSerif } from "@/components/landing/landing-shell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { landingCarousels } from "@/lib/landing-carousels";
import { cn } from "@/lib/utils";

const EXAMPLE_SPEEDS = [1.28, 0.74, 1.18, 0.82, 1.34, 0.7, 1.22, 0.78, 1.16, 0.86] as const;

const covers = landingCarousels.map(({ cover, title }, index) => ({
  src: cover,
  alt: title,
  speed: EXAMPLE_SPEEDS[index] ?? 1,
}));

function ExampleLightbox({ item }: { item: (typeof landingCarousels)[number] }) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const t = useTranslations("studio.workViewer");
  const total = item.slides.length;
  const step = (by: number) => setIndex((n) => (n + by + total) % total);
  const position = t("slideOf", { current: index + 1, total });
  const control = "text-white hover:bg-white/15 hover:text-white";

  return (
    <DialogContent
      showCloseButton={false}
      aria-describedby={undefined}
      className="z-[80] h-dvh max-w-none grid-rows-[auto_1fr_auto] gap-2 rounded-none border-0 bg-black px-0 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-white sm:max-w-none"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}
    >
      <div className="flex items-center justify-between px-4">
        <DialogTitle>{item.title}</DialogTitle>
        <DialogClose asChild>
          <Button variant="ghost" size="icon" className={control} aria-label={t("close")}>
            <XIcon className="size-5 stroke-[1.5]" />
          </Button>
        </DialogClose>
      </div>
      <motion.img
        key={item.slides[index]}
        src={item.slides[index]}
        alt={`${item.title} · ${position}`}
        className="size-full min-h-0 touch-pan-y object-contain"
        initial={reduce ? false : { opacity: 0.65 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.16 }}
        draggable={false}
        onPanEnd={(_, { offset }) => {
          if (Math.abs(offset.x) > Math.max(42, Math.abs(offset.y))) step(offset.x < 0 ? 1 : -1);
        }}
      />
      <div className="flex items-center justify-center gap-4">
        <Button variant="ghost" size="icon" className={control} aria-label={t("previousSlide")} onClick={() => step(-1)}>
          <ChevronLeftIcon className="size-5 stroke-[1.5]" />
        </Button>
        <span aria-live="polite" className="tabular-nums">{position}</span>
        <Button variant="ghost" size="icon" className={control} aria-label={t("nextSlide")} onClick={() => step(1)}>
          <ChevronRightIcon className="size-5 stroke-[1.5]" />
        </Button>
      </div>
    </DialogContent>
  );
}

export function ExampleCarousels() {
  const t = useTranslations("landing.examples");
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <section
        id="examples"
        className="scroll-mt-28 overflow-hidden bg-[#0a0a0a] py-10 text-white sm:py-16 dark:bg-black"
        aria-label={t("aria")}
      >
        <p
          className={cn(
            landSerif,
            "mx-auto mb-8 max-w-[18ch] px-3 text-center text-[2.25rem] leading-[1.1] text-white sm:mb-12 sm:px-5 sm:text-[3rem]",
          )}
        >
          {t("lead")}
        </p>

        <div className="mx-auto w-full max-w-[72rem] px-3 sm:px-5">
          <ScrollingGallery
            images={covers}
            onSelectImage={setOpen}
            aspectRatio={4 / 5}
            size={34}
            stagger={42}
            gap={18}
            parallax={1}
            skew={7}
            imageClassName="cursor-pointer rounded-md"
          />
        </div>
      </section>
      <Dialog open={open !== null} onOpenChange={(visible) => { if (!visible) setOpen(null); }}>
        {open !== null && <ExampleLightbox item={landingCarousels[open]} />}
      </Dialog>
    </>
  );
}
