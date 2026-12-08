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
  "overnight",
  "cracks",
  "warnings",
  "shareFails",
  "remembered",
  "designTools",
  "shadcn",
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
  "/landing/examples/10.webp",
  "/landing/examples/11.webp",
  "/landing/examples/12.webp",
  "/landing/examples/13.webp",
  "/landing/examples/14.webp",
  "/landing/examples/15.webp",
  "/landing/examples/16.webp",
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
  index,
  onOpen,
  imgRef,
  onLoad,
}: {
  item: ExampleItem;
  index: number;
  onOpen: (item: ExampleItem) => void;
  imgRef?: (node: HTMLImageElement | null) => void;
  onLoad?: () => void;
}) {
  return (
    <article className="absolute inset-0 overflow-hidden">
      <button
        type="button"
        className="absolute inset-0 cursor-zoom-in"
        aria-label={item.title}
        onClick={() => onOpen(item)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={item.src}
          alt=""
          className={cn("absolute inset-0 h-full w-full object-cover", framePosition(index))}
          decoding="async"
          draggable={false}
          onLoad={onLoad}
        />
      </button>
    </article>
  );
}

function ExampleFrame({
  item,
  index,
  appear,
  interactive,
  onOpen,
  onSettled,
}: {
  item: ExampleItem;
  index: number;
  appear: boolean;
  interactive: boolean;
  onOpen: (item: ExampleItem) => void;
  onSettled?: (index: number) => void;
}) {
  const [decoded, setDecoded] = useState(!appear);

  const markReady = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete && node.naturalWidth > 0) setDecoded(true);
  }, []);

  useEffect(() => {
    if (!appear || decoded) return;
    const timer = window.setTimeout(() => setDecoded(true), 1600);
    return () => window.clearTimeout(timer);
  }, [appear, decoded]);

  useEffect(() => {
    if (!appear || !decoded) return;
    const timer = window.setTimeout(() => onSettled?.(index), 420);
    return () => window.clearTimeout(timer);
  }, [appear, decoded, index, onSettled]);

  return (
    <motion.div
      className={cn("absolute inset-0", interactive ? "z-[1]" : "pointer-events-none z-0")}
      aria-hidden={!interactive}
      initial={appear ? { opacity: 0 } : false}
      animate={{ opacity: !appear || decoded ? 1 : 0 }}
      transition={{ duration: appear && decoded ? 0.4 : 0, ease }}
    >
      <ExampleBlock
        item={item}
        index={index}
        onOpen={onOpen}
        imgRef={markReady}
        onLoad={() => setDecoded(true)}
      />
    </motion.div>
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

  const syncScroll = useCallback(
    (value: number) => {
      const pos = value * (count - 1);
      setActive((prev) => {
        let next = prev;
        while (next < count - 1 && pos > next + 0.62) next += 1;
        while (next > 0 && pos < next - 0.62) next -= 1;
        return next;
      });
    },
    [count],
  );

  useMotionValueEvent(scrollYProgress, "change", syncScroll);

  useEffect(() => {
    syncScroll(scrollYProgress.get());
  }, [scrollYProgress, syncScroll]);

  const shownRef = useRef(active);
  const activeRef = useRef(active);
  activeRef.current = active;
  const [stack, setStack] = useState<number[]>([0]);

  const commit = useCallback((index: number) => {
    if (activeRef.current !== index) return;
    shownRef.current = index;
    setStack((prev) => (prev.length === 1 && prev[0] === index ? prev : [index]));
  }, []);

  useEffect(() => {
    if (reduce) return;
    if (active === shownRef.current) {
      setStack((prev) => (prev.length === 1 && prev[0] === active ? prev : [active]));
      return;
    }
    const base = shownRef.current;
    setStack((prev) =>
      prev.length === 2 && prev[0] === base && prev[1] === active ? prev : [base, active],
    );
  }, [active, reduce]);

  useEffect(() => {
    const ahead = [active - 1, active, active + 1, active + 2];
    for (const index of ahead) {
      const src = items[index]?.src;
      if (!src) continue;
      const img = new Image();
      img.decoding = "async";
      img.src = src;
    }
  }, [active, items]);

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
        <motion.div
          className="sticky top-0 flex h-dvh items-center justify-center overflow-hidden px-3 pt-[max(5.25rem,calc(env(safe-area-inset-top)+4.75rem))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:pt-[5.5rem] sm:pb-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55, ease }}
        >
          <div className="relative aspect-[3/4] h-[min(calc(100dvh-7.25rem),calc((100vw-1.5rem)*4/3),52rem)] w-auto max-w-full overflow-hidden rounded-4xl bg-muted/50 sm:h-[min(calc(100dvh-7rem),calc((100vw-2.5rem)*4/3),52rem)]">
            {stack.map((index, layer) => {
              const item = items[index];
              if (!item) return null;
              const isTop = layer === stack.length - 1;
              const appear = isTop && stack.length > 1;
              return (
                <ExampleFrame
                  key={item.id}
                  item={item}
                  index={index}
                  appear={appear}
                  interactive={isTop}
                  onOpen={setOpen}
                  onSettled={appear ? commit : undefined}
                />
              );
            })}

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
        </motion.div>
      </section>
      <ExampleLightbox item={open} onClose={close} />
    </>
  );
}
