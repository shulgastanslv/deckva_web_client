"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { heroThreadsPosts } from "@/components/landing/threads-content";
import { ThreadsUI, type ThreadsPostData } from "@/components/landing/threads-ui";
import { IPHONE_17_PRO, PhoneFrame } from "@/components/studio/ui/phone-frame";
import { landWash } from "@/components/landing/landing-shell";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { DAILY_GENERATION_LIMIT } from "@/lib/studio/plans";
import { cn } from "@/lib/utils";

export { PhoneFrame };

/** Native phone aspect (width / height). */
const PHONE_AR = IPHONE_17_PRO.width / IPHONE_17_PRO.height;

/** Front phone width as a fraction of the stack stage. */
const PHONE_W = 0.8;
/** Back phone — slightly smaller so it reads farther away. */
const BACK_PHONE_W = 0.72;
/** Extra stage height for the offset + tilted pair. */
const STACK_Y = 1;

const phoneShadow = "drop-shadow-[0_18px_40px_rgba(0,0,0,0.28)]";

function ThreadsPhone({
  posts,
  autoplay = false,
  priorityMedia = false,
  compact = false,
  className,
}: {
  posts: ThreadsPostData[];
  autoplay?: boolean;
  /** Front phone: this frame is the LCP image. */
  priorityMedia?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <PhoneFrame
      size="fluid"
      priority={priorityMedia}
      className={cn(phoneShadow, className)}
    >
      <ThreadsUI
        posts={posts}
        autoplay={autoplay}
        showReplyBar={false}
        showTabBar
        compact={compact}
        priorityMedia
      />
    </PhoneFrame>
  );
}

function useHeroPosts() {
  const t = useTranslations("landing.heroPosts");

  return useMemo(
    () =>
      heroThreadsPosts({
        front: {
          text: t("postA.text"),
          time: t("postA.time"),
          topic: t("postA.topic"),
        },
        back: {
          text: t("postB.text"),
          time: t("postB.time"),
        },
        comments: {
          c1: { text: t("comments.c1.text"), time: t("comments.c1.time") },
          c1r1: {
            text: t("comments.c1r1.text"),
            time: t("comments.c1r1.time"),
          },
          c2: { text: t("comments.c2.text"), time: t("comments.c2.time") },
          b1: { text: t("comments.b1.text"), time: t("comments.b1.time") },
        },
      }),
    [t],
  );
}

function PhoneStack({
  front,
  back,
  className,
}: {
  front: ThreadsPostData[];
  back: ThreadsPostData[];
  className?: string;
}) {
  const [autoplay, setAutoplay] = useState(false);
  useEffect(() => {
    const playId = window.setTimeout(() => setAutoplay(true), 12000);
    return () => window.clearTimeout(playId);
  }, []);

  return (
    <div
      className={cn("pointer-events-none relative", className)}
      style={{
        aspectRatio: `${1} / ${(PHONE_W / PHONE_AR) * STACK_Y}`,
      }}
    >
      <div
        className="absolute top-0 left-0 z-[1] -rotate-6"
        style={{ width: `${BACK_PHONE_W * 100}%` }}
      >
        <ThreadsPhone posts={back} compact />
      </div>

      <div
        className="absolute right-0 bottom-0 z-10 rotate-[3deg]"
        style={{ width: `${PHONE_W * 100}%` }}
      >
        <ThreadsPhone posts={front} autoplay={autoplay} priorityMedia />
      </div>
    </div>
  );
}

export function HeroSection() {
  const t = useTranslations("landing");
  const posts = useHeroPosts();

  return (
    <section
      className="land-wash relative min-h-[70svh] overflow-x-clip text-white"
      style={landWash(0, 1)}
    >
      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col px-4 pt-[calc(6.5rem+env(safe-area-inset-top))] pb-16 sm:px-6 sm:pb-20 lg:min-h-[100svh] lg:flex-row lg:items-center lg:justify-center lg:gap-12 lg:px-8 lg:pb-28 lg:pt-[calc(7rem+env(safe-area-inset-top))] xl:gap-16">
        <div className="flex w-full shrink-0 flex-col items-start text-left lg:w-[30rem] xl:w-[34rem]">
          <h1 className="whitespace-pre-line text-[2.35rem] font-semibold tracking-[-0.03em] leading-[1.02] sm:text-5xl lg:text-[4.25rem] lg:leading-[1.05]">
            {t("hero.title")}
          </h1>
          <p className="mt-4 max-w-[28rem] text-base leading-snug text-white/80 sm:mt-5 sm:text-xl">
            {t("hero.sub")}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-start gap-x-5 gap-y-3 sm:mt-7">
            <Button
              asChild
              className="h-12 rounded-full bg-white px-6 text-land-blue hover:bg-white/90"
            >
              <a
                href="/studio"
                onClick={() =>
                  trackEvent("landing_cta_click", { place: "hero" })
                }
              >
                {t("ctaStudio")}
              </a>
            </Button>
            <a
              href="#features"
              className="text-sm font-medium text-white/75 hover:text-white"
            >
              {t("hero.howLink")}
            </a>
          </div>
          <p className="mt-3 text-sm text-white/65 sm:mt-4">
            {t("freeLine", { count: DAILY_GENERATION_LIMIT })}
          </p>
        </div>

        <div className="mx-auto mt-6 w-[min(100%,24rem)] sm:w-[min(100%,28rem)] lg:mx-0 lg:mt-0 lg:w-[min(100%,30rem)] xl:w-[32rem]">
          <PhoneStack front={posts.front} back={posts.back} />
        </div>
      </div>
    </section>
  );
}

/** @deprecated Use HeroSection — kept for older imports */
export function HeroStage() {
  const posts = useHeroPosts();
  return (
    <PhoneStack
      front={posts.front}
      back={posts.back}
      className="mx-auto w-[min(100%,28rem)]"
    />
  );
}
