"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import { useTranslations } from "next-intl";

import { ScrollingGallery } from "@/components/dimaac/scrolling-gallery";
import { XIcon } from "@/components/icons/x";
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

const EXAMPLE_SPEEDS = [1.28, 0.74, 1.18, 0.82, 1.34, 0.7, 1.22, 0.78, 1.16, 0.86] as const;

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

export function ExampleCarousels() {
  const t = useTranslations("landing.examples");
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

  const images = useMemo(
    () =>
      items.map((item, index) => ({
        src: item.src,
        alt: item.title,
        speed: EXAMPLE_SPEEDS[index] ?? 1,
      })),
    [items],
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
            "mx-auto mb-8 max-w-[18ch] px-3 text-center text-[2.25rem] leading-[1.1] text-white sm:mb-12 sm:px-5 sm:text-[3rem]",
          )}
        >
          {t("lead")}
        </p>

        <div
          className="mx-auto w-full max-w-[72rem] px-3 sm:px-5"
          onClick={(event) => {
            const picture = (event.target as HTMLElement).closest("img");
            const src = picture?.getAttribute("src");
            const item = items.find((row) => row.src === src);
            if (item) setOpen(item);
          }}
        >
          <ScrollingGallery
            images={images}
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
      <ExampleLightbox item={open} onClose={close} />
    </>
  );
}
