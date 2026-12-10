"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { landIsland, landSerif } from "@/components/landing/landing-shell";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { listCommunityShots } from "@/lib/landing/community-shots";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 3400;

export function CommunitySection() {
  const t = useTranslations("landing.community");
  const [shots, setShots] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [outgoing, setOutgoing] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void listCommunityShots().then((next) => {
      if (!cancelled) setShots(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (shots.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => {
        setOutgoing(shots[current] ?? null);
        return (current + 1) % shots.length;
      });
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [shots]);

  useEffect(() => {
    if (!outgoing) return;
    const timer = window.setTimeout(() => setOutgoing(null), 720);
    return () => window.clearTimeout(timer);
  }, [outgoing]);

  return (
    <section
      id="community"
      className="relative mx-auto w-full max-w-[1440px] scroll-mt-42 px-3 pt-2 sm:px-5"
    >
      <article className={cn(landIsland, "overflow-hidden sm:relative sm:min-h-[min(78dvh,52rem)]")}>
        <div
          className="relative aspect-[4/5] max-h-[46dvh] w-full bg-[#050038]/6 sm:absolute sm:inset-y-0 sm:right-0 sm:aspect-auto sm:max-h-none sm:h-full sm:w-[56%] dark:bg-muted/40"
          aria-hidden
        >
          {outgoing && outgoing !== shots[index] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={outgoing}
              alt=""
              className="absolute inset-0 h-full w-full object-cover object-center"
              decoding="async"
              draggable={false}
            />
          ) : null}
          {shots[index] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={shots[index]}
              src={shots[index]}
              alt=""
              className="absolute inset-0 h-full w-full object-cover object-center animate-[ui-fade-in_700ms_ease-out_both]"
              decoding="async"
              draggable={false}
            />
          ) : null}
        </div>
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-background from-[40%] via-background/90 via-[55%] to-transparent sm:block" />

        <div className="relative flex flex-col gap-6 px-5 py-8 sm:min-h-[min(78dvh,52rem)] sm:max-w-[34rem] sm:justify-between sm:px-12 sm:py-16 lg:px-16 lg:py-20">
          <h2
            className={cn(
              landSerif,
              "max-w-[10ch] text-[2.35rem] leading-[0.95] sm:max-w-[7ch] sm:text-[4.4rem] lg:text-[5.4rem]",
            )}
          >
            {t("title")}
          </h2>
          <div>
            <p className="max-w-[34ch] text-[15px] leading-relaxed text-[#050038]/70 dark:text-muted-foreground sm:max-w-[28ch] sm:text-lg">
              {t("lead")}
            </p>
            <Button
              asChild
              className="mt-6 h-12 rounded-full bg-white px-6 text-[15px] font-medium text-[#050038] hover:bg-white/90 sm:mt-8 dark:bg-white dark:text-[#050038]"
            >
              <a
                href="/studio/browse?tab=community"
                onClick={() =>
                  trackEvent("landing_cta_click", { place: "community" })
                }
              >
                {t("cta")}
              </a>
            </Button>
          </div>
        </div>
      </article>
    </section>
  );
}
