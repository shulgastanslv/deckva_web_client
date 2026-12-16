"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import {
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { useTranslations } from "next-intl";

import { ArrowUpIcon as ArrowUp } from "@/components/icons/arrow-up";
import { CheckIcon as Check } from "@/components/icons/check";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { LOGO_PATH_BACK, LOGO_PATH_FRONT } from "@/components/logo/logo-paths";
import { landSectionPad } from "@/components/landing/landing-shell";
import { cn } from "@/lib/utils";

const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;

/** Dark abstract oil / painting wash — full-bleed, high-res like Lovart. */
const BG =
  "https://images.unsplash.com/photo-1570475711341-e3d7cb3722c8?auto=format&fit=crop&w=2880&q=90";

const SELECTION = "#0D99FF";

const BOARD = [
  {
    key: "tl",
    src: u("photo-1602928298849-325cec8771c0"),
    className: "left-[6%] top-[8%] w-[22%]",
  },
  {
    key: "hero",
    src: u("photo-1602874801007-bd458bb1b8b6"),
    className: "left-[32%] top-[10%] z-20 w-[28%]",
    selected: true,
  },
  {
    key: "tr",
    src: u("photo-1493612276216-ee3925520721"),
    className: "right-[6%] top-[7%] w-[23%] rotate-[2deg]",
  },
  {
    key: "ml",
    src: u("photo-1541643600914-78b084683601"),
    className: "left-[7%] bottom-[9%] w-[21%] rotate-[-2deg]",
  },
  {
    key: "mr",
    src: u("photo-1611930022073-b7a4ba5fcccd"),
    className: "right-[7%] top-[40%] w-[20%]",
  },
  {
    key: "br",
    src: u("photo-1523293182086-7651a899d37f"),
    className: "right-[9%] bottom-[8%] w-[24%] rotate-[1.5deg]",
  },
  {
    key: "bc",
    src: u("photo-1482160549825-59d1b23cb208"),
    className: "left-[36%] bottom-[8%] w-[18%] rotate-[-2deg]",
  },
] as const;

const STEPS = ["intent", "trends", "refs"] as const;

const ease = [0.22, 1, 0.36, 1] as const;

function StepRow({
  label,
  phase,
}: {
  label: string;
  phase: "hidden" | "running" | "done";
}) {
  if (phase === "hidden") return null;

  return (
    <motion.li
      className="flex items-center gap-3 text-[15px] text-white/60"
      initial={{ opacity: 0, filter: "blur(4px)", y: 6 }}
      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      transition={{ duration: 0.35, ease }}
    >
      <span className="flex size-6 items-center justify-center rounded-full bg-white/10 text-white/85">
        {phase === "running" ? (
          <span
            aria-hidden
            className="size-3.5 animate-spin rounded-full border-[1.5px] border-white/25 border-t-white/80"
          />
        ) : (
          <Check className="size-3.5 stroke-[1.5]" />
        )}
      </span>
      {label}
    </motion.li>
  );
}

function StreamText({
  text,
  active,
  reduce,
}: {
  text: string;
  active: boolean;
  reduce: boolean;
}) {
  const [n, setN] = useState(reduce || !active ? text.length : 0);

  useEffect(() => {
    if (reduce) {
      setN(text.length);
      return;
    }
    if (!active) {
      setN(0);
      return;
    }

    setN(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      if (i >= text.length) {
        setN(text.length);
        window.clearInterval(id);
        return;
      }
      setN(i);
    }, 16);
    return () => window.clearInterval(id);
  }, [active, reduce, text]);

  const shown = text.slice(0, n);
  const streaming = active && n < text.length;

  return (
    <p className="text-[15px] leading-relaxed text-white/75">
      {shown}
      {streaming ? (
        <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-white/70 align-baseline" />
      ) : null}
    </p>
  );
}

/** Floating Deckva studio — AI generate timeline in the chat rail. */
export function WorkspaceShowcase() {
  const t = useTranslations("landing.workspace");
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { once: true, amount: 0.35 });

  const [briefOn, setBriefOn] = useState(false);
  const [stepPhase, setStepPhase] = useState<
    Array<"hidden" | "running" | "done">
  >(["hidden", "hidden", "hidden"]);
  const [replyOn, setReplyOn] = useState(false);
  const [boardOn, setBoardOn] = useState(false);

  const reply = t("reply");

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setBriefOn(true);
      setStepPhase(["done", "done", "done"]);
      setReplyOn(true);
      setBoardOn(true);
      return;
    }

    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    later(() => setBriefOn(true), 120);
    later(() => setStepPhase(["running", "hidden", "hidden"]), 520);
    later(() => setStepPhase(["done", "running", "hidden"]), 1100);
    later(() => setStepPhase(["done", "done", "running"]), 1680);
    later(() => setStepPhase(["done", "done", "done"]), 2240);
    later(() => setReplyOn(true), 2480);
    later(() => setBoardOn(true), 2800);

    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [inView, reduce]);

  return (
    <section
      id="workspace"
      ref={rootRef}
      className={cn(
        "relative scroll-mt-28 overflow-hidden mb-10",
        landSectionPad,
      )}
      aria-label={t("aria")}
    >
      {/* Full-bleed painted wash — keep color alive (Lovart-style gallery print). */}
      <div className="absolute inset-0">
        <Image
          src={BG}
          alt=""
          fill
          quality={92}
          className="object-cover object-center"
          sizes="100vw"
          priority={false}
        />
        {/* Soft edge only — no heavy black wash that kills the paint. */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(75% 65% at 50% 48%, transparent 35%, rgba(0,0,0,0.22) 100%)",
          }}
        />
      </div>

      <div className="relative mx-auto flex w-full max-w-[min(94vw,1360px)] flex-col items-center">
        <div className="dark w-full overflow-hidden rounded-[1.25rem] bg-[#141414] text-foreground ring-1 ring-white/10 sm:rounded-[1.5rem]">
          <div className="grid min-h-[44rem] lg:min-h-[min(90vh,56rem)] lg:grid-cols-[minmax(20rem,34%)_minmax(0,1fr)]">
            <aside className="flex min-h-[34rem] flex-col border-b border-white/10 bg-[#1a1a1a] lg:min-h-0 lg:border-r lg:border-b-0">

              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pb-5 pt-10">
                <motion.div
                  className="rounded-xl bg-white/5 px-4 py-3.5 text-[15px] leading-relaxed text-white/90"
                  initial={false}
                  animate={
                    briefOn
                      ? { opacity: 1, y: 0, filter: "blur(0px)" }
                      : { opacity: 0, y: 8, filter: "blur(6px)" }
                  }
                  transition={{ duration: 0.4, ease }}
                >
                  {t("brief")}
                </motion.div>

                <ul className="space-y-3">
                  {STEPS.map((id, index) => (
                    <StepRow
                      key={id}
                      label={t(`steps.${id}`)}
                      phase={stepPhase[index] ?? "hidden"}
                    />
                  ))}
                </ul>

                {replyOn ? (
                  <motion.div
                    className="min-h-[7.5rem]"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease }}
                  >
                    <StreamText
                      text={reply}
                      active={replyOn}
                      reduce={Boolean(reduce)}
                    />
                  </motion.div>
                ) : (
                  <div className="min-h-[7.5rem]" aria-hidden />
                )}
              </div>

              <div className="shrink-0 px-4 pb-4 pt-1">
                <div className="flex items-center gap-1.5 rounded-[28px] bg-white/6 p-2.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md text-white/45">
                    <Plus className="size-5 stroke-[1.5]" />
                  </span>
                  <span className="min-w-0 flex-1 truncate px-1.5 text-[15px] text-white/40">
                    {t("placeholder")}
                  </span>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-black">
                    <ArrowUp className="size-5 stroke-[1.5]" />
                  </span>
                </div>
              </div>
            </aside>

            <div className="relative min-h-[26rem] overflow-hidden bg-[#0c0c0c] lg:min-h-0">
              {BOARD.map((item, index) => (
                <motion.div
                  key={item.key}
                  className={cn(
                    "absolute aspect-[3/4] overflow-hidden rounded-md bg-white/5",
                    item.className,
                    "selected" in item && item.selected && "z-20",
                  )}
                  style={
                    "selected" in item && item.selected
                      ? ({
                          outline: `2px solid ${SELECTION}`,
                          outlineOffset: 2,
                        } satisfies CSSProperties)
                      : undefined
                  }
                  initial={false}
                  animate={
                    boardOn
                      ? { opacity: 1, scale: 1, filter: "blur(0px)" }
                      : { opacity: 0, scale: 0.94, filter: "blur(8px)" }
                  }
                  transition={{
                    duration: 0.55,
                    delay: reduce ? 0 : index * 0.09,
                    ease,
                  }}
                >
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    quality={85}
                    className="object-cover"
                    sizes="(min-width: 1024px) 28vw, 45vw"
                  />
                  {"selected" in item && item.selected ? (
                    <span className="absolute top-2.5 left-2.5 rounded-md bg-black/55 px-2 py-1 text-[11px] font-normal tracking-wide text-white backdrop-blur-sm">
                      Image · 800 × 1440
                    </span>
                  ) : null}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
