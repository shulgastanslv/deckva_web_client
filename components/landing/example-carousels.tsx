"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import { useTranslations } from "next-intl";

import { XIcon } from "@/components/icons/x";
import { InfiniteGallery } from "@/components/infinite-gallery/infinite-gallery";
import { landSerif } from "@/components/landing/landing-shell";
import { cn } from "@/lib/utils";

const EXAMPLE_IMAGES = [
  "/landing/examples/1.webp",
  "/landing/examples/2.webp",
  "/landing/examples/3.webp",
  "/landing/examples/4.webp",
  "/landing/examples/5.webp",
  "/landing/examples/6.webp",
  "/landing/examples/7.webp",
  "/landing/examples/8.webp",
  "/landing/examples/9.webp",
  "/landing/examples/10.webp",
] as const;

type ExampleItem = {
  id: string;
  title: string;
  src: string;
};

const ease = [0.22, 1, 0.36, 1] as const;

function ExampleLightbox({
  item,
  onClose,
}: {
  item: ExampleItem | null;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const t = useTranslations("common");

  useEffect(() => {
    if (!item) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.28, ease }}
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          <motion.img
            src={item.src}
            alt={item.title}
            className="h-full max-h-[100dvh] w-auto max-w-[100vw] object-contain"
            initial={reduce ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.98 }}
            transition={{ duration: reduce ? 0 : 0.45, ease }}
            draggable={false}
          />
          <button
            type="button"
            className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 flex size-10 items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
            aria-label={t("close")}
            onClick={onClose}
          >
            <XIcon className="size-5" />
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function ExamplesGallery({
  items,
  onOpen,
  reduce,
}: {
  items: ExampleItem[];
  onOpen: (item: ExampleItem) => void;
  reduce: boolean | null;
}) {
  if (reduce) {
    return (
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.title}
            onClick={() => onOpen(item)}
            className="relative aspect-[3/4] w-full overflow-hidden rounded-md bg-white/5"
          >
            <Image
              src={item.src}
              alt=""
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 20vw, 40vw"
            />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <InfiniteGallery
        perView={4.5}
        gap={16}
        speed={5}
        inertia={0.72}
        dragMultiplier={2.4}
        className="flex h-[min(72vh,640px)] w-full cursor-grab items-center active:cursor-grabbing"
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.title}
            onClick={() => onOpen(item)}
            className="relative aspect-[3/4] w-full overflow-hidden rounded-md bg-white/5"
          >
            <Image
              src={item.src}
              alt=""
              fill
              quality={85}
              draggable={false}
              className="pointer-events-none object-cover"
              sizes="(min-width: 1024px) 18vw, 40vw"
            />
          </button>
        ))}
      </InfiniteGallery>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#0a0a0a] to-transparent sm:w-20 dark:from-black" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#0a0a0a] to-transparent sm:w-20 dark:from-black" />
    </div>
  );
}

export function ExampleCarousels() {
  const t = useTranslations("landing.examples");
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<ExampleItem | null>(null);
  const close = useCallback(() => setOpen(null), []);

  const items = useMemo<ExampleItem[]>(
    () =>
      EXAMPLE_IMAGES.map((src, index) => ({
        id: `ex-${index + 1}`,
        title: t("title"),
        src,
      })),
    [t],
  );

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
            "mx-auto mb-8 max-w-[16ch] px-3 text-center text-[2.25rem] leading-[1.1] text-white sm:mb-12 sm:px-5 sm:text-[3rem]",
          )}
        >
          {t("lead")}
        </p>

        <ExamplesGallery items={items} onOpen={setOpen} reduce={reduce} />
      </section>
      <ExampleLightbox item={open} onClose={close} />
    </>
  );
}
