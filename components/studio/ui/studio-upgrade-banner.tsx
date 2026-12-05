"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { UsersIcon as Users } from "@/components/icons/users";
import { WarningIcon as WarningCircle } from "@/components/icons/warning";
import { XIcon as X } from "@/components/icons/x";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { FaTelegram, FaThreads } from "react-icons/fa6";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DAILY_GENERATION_LIMIT } from "@/lib/studio/plans";
import { useGenerationStatus } from "@/lib/studio/queries";
import { SOCIAL_LINKS } from "@/lib/social";
import { cn } from "@/lib/utils";

const SOCIAL_DISMISS_KEY = "studio:social-banner-dismissed";
const COMMUNITY_DISMISS_KEY = "studio:community-banner-dismissed";
const LIMIT_DISMISS_KEY = "studio:daily-limit-banner-dismissed";
const COMMUNITY_HREF = "/studio/browse?tab=community";

type Slide = {
  id: string;
  icon: ReactNode;
  body: ReactNode;
  detail?: string;
};

export function StudioUpgradeBanner({ className }: { className?: string }) {
  const t = useTranslations("studio.upgrade");
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const dragRef = useRef<{ x: number } | null>(null);
  const pausedRef = useRef(false);
  const slideCountRef = useRef(0);

  const [socialDismissed, setSocialDismissed] = useState(false);
  const [communityDismissed, setCommunityDismissed] = useState(false);
  const [limitDismissed, setLimitDismissed] = useState(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const generation = useGenerationStatus(signedIn);
  const exhausted = generation.data
    ? !generation.data.entitlement.canGenerate
    : false;

  useEffect(() => {
    setMounted(true);
    setSocialDismissed(sessionStorage.getItem(SOCIAL_DISMISS_KEY) === "1");
    setCommunityDismissed(sessionStorage.getItem(COMMUNITY_DISMISS_KEY) === "1");
    setLimitDismissed(sessionStorage.getItem(LIMIT_DISMISS_KEY) === "1");
  }, []);

  const showSocial = mounted && !socialDismissed;
  const showCommunity = mounted && !communityDismissed;
  const showLimit = mounted && exhausted && !limitDismissed;

  const slides = useMemo<Slide[]>(() => {
    const next: Slide[] = [];
    if (showSocial) {
      next.push({
        id: "social",
        icon: (
          <span className="flex shrink-0 items-center gap-1.5 text-foreground/85">
            <FaThreads className="size-4" aria-hidden />
            <FaTelegram className="size-4" aria-hidden />
          </span>
        ),
        body: t.rich("followSocial", {
          threads: (chunks) => (
            <a
              href={SOCIAL_LINKS.threads}
              target="_blank"
              rel="noreferrer"
              className="font-medium underline decoration-foreground/25 underline-offset-2 transition-colors hover:decoration-foreground/60"
            >
              {chunks}
            </a>
          ),
          telegram: (chunks) => (
            <a
              href={SOCIAL_LINKS.telegram}
              target="_blank"
              rel="noreferrer"
              className="font-medium underline decoration-foreground/25 underline-offset-2 transition-colors hover:decoration-foreground/60"
            >
              {chunks}
            </a>
          ),
        }),
      });
    }
    if (showCommunity) {
      next.push({
        id: "community",
        icon: (
          <Users className="size-5 shrink-0 stroke-[1.5] text-foreground/85" aria-hidden />
        ),
        body: t.rich("communityPost", {
          community: (chunks) => (
            <Link
              href={COMMUNITY_HREF}
              className="font-medium underline decoration-foreground/25 underline-offset-2 transition-colors hover:decoration-foreground/60"
            >
              {chunks}
            </Link>
          ),
        }),
      });
    }
    if (showLimit) {
      next.push({
        id: "limit",
        icon: (
          <WarningCircle
            className="size-5 shrink-0 stroke-[1.75] opacity-95"
            aria-hidden
          />
        ),
        body: t("dailyLimitReached", { limit: DAILY_GENERATION_LIMIT }),
      });
    }
    return next;
  }, [showSocial, showCommunity, showLimit, t]);

  useEffect(() => {
    if (!showLimit) return;
    const index = slides.findIndex((s) => s.id === "limit");
    if (index >= 0) setActive(index);
  }, [showLimit, slides]);

  useEffect(() => {
    if (active >= slides.length) {
      setActive(Math.max(0, slides.length - 1));
    }
  }, [active, slides.length]);

  pausedRef.current = paused;
  slideCountRef.current = slides.length;

  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      const wait = 20_000 + Math.round(Math.random() * 10_000);
      timer = window.setTimeout(() => {
        if (!pausedRef.current) {
          const count = slideCountRef.current;
          if (count > 1) setActive((current) => (current + 1) % count);
        }
        schedule();
      }, wait);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, []);

  const goTo = useCallback(
    (index: number) => {
      if (slides.length < 1) return;
      const count = slides.length;
      setActive(((index % count) + count) % count);
    },
    [slides.length],
  );

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (slides.length < 2) return;
    if ((event.target as HTMLElement).closest("a, button")) return;
    dragRef.current = { x: event.clientX };
    setPaused(true);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = dragRef.current;
    dragRef.current = null;
    setPaused(false);
    if (!start || slides.length < 2) return;
    const delta = event.clientX - start.x;
    if (delta <= -36) goTo(active + 1);
    else if (delta >= 36) goTo(active - 1);
  };

  const dismissCurrent = () => {
    const slide = slides[active];
    if (!slide) return;
    if (slide.id === "social") {
      sessionStorage.setItem(SOCIAL_DISMISS_KEY, "1");
      setSocialDismissed(true);
      return;
    }
    if (slide.id === "community") {
      sessionStorage.setItem(COMMUNITY_DISMISS_KEY, "1");
      setCommunityDismissed(true);
      return;
    }
    sessionStorage.setItem(LIMIT_DISMISS_KEY, "1");
    setLimitDismissed(true);
  };

  if (!signedIn || !mounted || slides.length === 0) return null;

  return (
    <div className={cn("w-full shrink-0 px-4 pb-2 md:px-0 md:pt-0 md:pb-0", className)}>
      <div
        className="mx-0 flex items-center gap-2 rounded-3xl bg-muted/40 px-6 py-3 mt-2 text-foreground md:bg-studio-panel"
      >
        <div
          className="min-w-0 flex-1 touch-pan-y overflow-hidden"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            dragRef.current = null;
            setPaused(false);
          }}
        >
          <div
            className="flex w-full min-w-0 transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${active * 100}%)` }}
          >
          {slides.map((slide) => (
            <div
              key={slide.id}
              className="flex w-full shrink-0 basis-full items-center gap-3 pr-1"
            >
              {slide.icon}
              {slide.detail ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <p className="min-w-0 flex-1 cursor-default truncate text-[13px] leading-snug sm:text-[14px]">
                      {slide.body}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    sideOffset={8}
                    className="max-w-sm text-left"
                  >
                    {slide.detail}
                  </TooltipContent>
                </Tooltip>
              ) : (
                <p className="min-w-0 flex-1 text-[13px] leading-snug sm:text-[14px]">
                  {slide.body}
                </p>
              )}
            </div>
          ))}
          </div>
        </div>

        {slides.length > 1 ? (
          <div className="flex shrink-0 items-center gap-1">
            {slides.map((dot, index) => (
              <button
                key={dot.id}
                type="button"
                aria-label={t("slideDot", { index: index + 1 })}
                aria-current={index === active}
                onClick={() => goTo(index)}
                className={cn(
                  "size-2 rounded-full transition-colors",
                  index === active
                    ? "bg-foreground/70"
                    : "bg-foreground/25 hover:bg-foreground/40",
                )}
              />
            ))}
          </div>
        ) : null}

        <button
          type="button"
          aria-label={t("dismiss")}
          onClick={dismissCurrent}
          className="shrink-0 rounded-md p-1 opacity-80 transition-opacity hover:bg-foreground/10 hover:opacity-100"
        >
          <X className="size-5" />
        </button>
      </div>
    </div>
  );
}
