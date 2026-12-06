"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { useTranslations } from "next-intl";

import { XIcon } from "@/components/icons/x";
import { landSectionPad } from "@/components/landing/landing-shell";
import { cn } from "@/lib/utils";

const EXAMPLE_IDS = [
  "launch",
  "howto",
  "checklist",
  "offer",
  "tips",
  "myths",
  "story",
  "compare",
  "mistakes",
] as const;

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
] as const;
 
type ExampleItem = {
  id: (typeof EXAMPLE_IDS)[number];
  title: string;
  src: string;
};

const ease = [0.22, 1, 0.36, 1] as const;

function framePosition(index: number) {
  if (index % 3 === 1) return "object-[center_20%]";
  if (index % 3 === 2) return "object-bottom";
  return "object-top";
}

function ExampleBlock({
  item,
  active,
  index,
  onOpen,
}: {
  item: ExampleItem;
  active: boolean;
  index: number;
  onOpen: (item: ExampleItem) => void;
}) {
  return (
    <motion.article
      aria-hidden={!active}
      className={cn(
        "absolute inset-0 overflow-hidden",
        active ? "pointer-events-auto" : "pointer-events-none",
      )}
      initial={false}
      animate={{
        opacity: active ? 1 : 0,
        scale: active ? 1 : 1.04,
        y: active ? 0 : 22,
      }}
      transition={{ duration: 0.6, ease }}
    >
      <button
        type="button"
        className="absolute inset-0 cursor-zoom-in"
        aria-label={item.title}
        tabIndex={active ? 0 : -1}
        onClick={() => onOpen(item)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.src}
          alt=""
          className={cn("absolute inset-0 h-full w-full object-cover", framePosition(index))}
          loading={index === 0 ? "eager" : "lazy"}
          draggable={false}
        />
      </button>
    </motion.article>
  );
}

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

function StaticExamples({
  items,
  onOpen,
}: {
  items: ExampleItem[];
  onOpen: (item: ExampleItem) => void;
}) {
  return (
    <section id="examples" className={cn("scroll-mt-28", landSectionPad)}>
      <div className="mx-auto flex w-full max-w-[min(100%,calc(min(85dvh,52rem)*3/4))] flex-col gap-3">
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.title}
            onClick={() => onOpen(item)}
            className="relative aspect-[3/4] max-h-[min(85dvh,52rem)] w-full cursor-zoom-in overflow-hidden rounded-4xl bg-muted/50"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.src}
              alt=""
              className={cn("absolute inset-0 h-full w-full object-cover", framePosition(index))}
              loading="lazy"
            />
          </button>
        ))}
      </div>
    </section>
  );
}

export function ExampleCarousels() {
  const t = useTranslations("landing.examples");
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<ExampleItem | null>(null);
  const close = useCallback(() => setOpen(null), []);

  const items = useMemo<ExampleItem[]>(
    () =>
      EXAMPLE_IDS.map((id, index) => ({
        id,
        title: t(`items.${id}.title`),
        src: EXAMPLE_IMAGES[index],
      })),
    [t],
  );

  const count = items.length;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(
      count - 1,
      Math.max(0, Math.round(value * (count - 1))),
    );
    setActive((prev) => (prev === next ? prev : next));
  });

  if (reduce) {
    return (
      <>
        <StaticExamples items={items} onOpen={setOpen} />
        <ExampleLightbox item={open} onClose={close} />
      </>
    );
  }

  return (
    <>
      <section
        id="examples"
        ref={containerRef}
        className="relative scroll-mt-28"
        style={{ height: `${count * 100}vh` }}
        aria-label={t("aria")}
      >
        <div className="sticky top-0 flex h-dvh items-center justify-center overflow-hidden px-3 pt-[max(5.25rem,calc(env(safe-area-inset-top)+4.75rem))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:pt-[5.5rem] sm:pb-4">
          <div className="relative aspect-[3/4] h-[min(calc(100dvh-7.25rem),calc((100vw-1.5rem)*4/3),52rem)] w-auto max-w-full overflow-hidden rounded-4xl bg-muted/50 sm:h-[min(calc(100dvh-7rem),calc((100vw-2.5rem)*4/3),52rem)]">
            {items.map((item, index) => (
              <ExampleBlock
                key={item.id}
                item={item}
                index={index}
                active={active === index}
                onOpen={setOpen}
              />
            ))}

            <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center gap-2">
              {items.map((item, index) => (
                <span
                  key={item.id}
                  aria-hidden
                  className={cn(
                    "size-2 rounded-full transition-colors duration-300",
                    active === index ? "bg-white" : "bg-white/35",
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
      <ExampleLightbox item={open} onClose={close} />
    </>
  );
}
