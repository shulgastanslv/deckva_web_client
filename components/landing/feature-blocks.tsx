"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { landIsland, landSerif } from "@/components/landing/landing-shell";
import { MobileStudioVisual } from "@/components/landing/mobile-studio-visual";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const FEATURE_IDS = [
  "generate",
  "edit",
  "assistant",
  "codeblock",
  "mockups",
  "mobile",
  "export",
] as const;

const ASSISTANT_SKILLS = [
  "rewrite",
  "colors",
  "shorter",
  "contrast",
  "photos",
] as const;

type FeatureId = (typeof FEATURE_IDS)[number];

type ImageFeatureMeta = {
  href: string;
  place: string;
  reverse?: boolean;
  kind: "image";
  src: string;
  width: number;
  height: number;
  grid: string;
  visual: string;
};

type CustomFeatureMeta = {
  href: string;
  place: string;
  reverse?: boolean;
  kind: "mobile" | "skills";
  grid: string;
  visual: string;
};

type FeatureMeta = ImageFeatureMeta | CustomFeatureMeta;

const FEATURE_META: Record<FeatureId, FeatureMeta> = {
  generate: {
    href: "/studio",
    place: "feature_generate",
    kind: "image",
    src: "/landing/write-topic.png",
    width: 1083,
    height: 710,
    grid: "lg:grid-cols-[0.95fr_1.2fr] lg:gap-12 xl:gap-14",
    visual: "max-w-[120rem] lg:max-w-none",
  },
  assistant: {
    href: "/studio",
    place: "feature_assistant",
    kind: "skills",
    grid: "grid-cols-1",
    visual: "w-full max-w-none",
  },
  edit: {
    href: "/studio",
    place: "feature_edit",
    reverse: true,
    kind: "image",
    src: "/landing/edit-slide.png",
    width: 739,
    height: 869,
    grid: "lg:grid-cols-[0.75fr_1.5fr] lg:gap-12 xl:gap-14",
    visual: "max-w-[120rem] lg:max-w-none",
  },
  codeblock: {
    href: "/studio",
    place: "feature_codeblock",
    kind: "image",
    src: "/landing/code.png",
    width: 1083,
    height: 710,
    grid: "lg:grid-cols-[0.95fr_1.2fr] lg:gap-12 xl:gap-14",
    visual: "max-w-[120rem] lg:max-w-none",
  },
  mockups: {
    href: "/studio",
    place: "feature_mockups",
    reverse: true,
    kind: "image",
    src: "/landing/mockups.jpg",
    width: 1000,
    height: 1500,
    grid: "lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 xl:gap-14",
    visual: "max-w-[22rem] sm:max-w-[26rem] lg:max-w-[30rem]",
  },
  mobile: {
    href: "/studio",
    place: "feature_mobile",
    kind: "mobile",
    grid: "lg:grid-cols-[1.05fr_0.8fr] lg:gap-12 xl:gap-14",
    // Screen ≈ photo width (400px); bezel makes outer ~28rem
    visual: "max-w-[22rem] sm:max-w-[25rem] lg:max-w-[28rem]",
  },
  export: {
    href: "#pricing",
    place: "feature_export",
    reverse: true,
    kind: "image",
    src: "/landing/export.png",
    width: 739,
    height: 869,
    grid: "lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 xl:gap-14",
    visual: "max-w-[24rem] sm:max-w-[28rem] lg:max-w-[32rem]",
  },
};

const contrastButton =
  "h-12 rounded-full bg-white px-6 text-[15px] font-medium text-[#050038] hover:bg-white/90 dark:bg-white dark:text-[#050038]";

function SkillCard({ src, label, step }: { src?: string; label: string; step: number }) {
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [missing, setMissing] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) setShown(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        if (visible) setShown(true);
        const video = videoRef.current;
        if (!video || reduce) return;
        if (visible) void video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <figure
      ref={ref}
      className={cn(
        "relative min-w-0 overflow-hidden rounded-4xl bg-[#050038]/6 dark:bg-muted/40",
        shown
          ? "animate-[ui-fade-up_640ms_cubic-bezier(0.23,1,0.32,1)_both]"
          : "opacity-0",
      )}
    >
      <div className="relative aspect-[16/9] min-h-64 sm:min-h-80">
        {missing || !src ? null : (
          <video
            ref={videoRef}
            src={src}
            className="absolute inset-0 h-full w-full object-cover object-center"
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setMissing(true)}
          />
        )}
        {missing ? null : (
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        )}
        <figcaption
          className={cn(
            "absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-6 py-6 sm:px-8 sm:py-8",
            missing ? "text-foreground" : "text-white",
          )}
        >
          <span className={cn(landSerif, "max-w-[16ch] text-[1.7rem] leading-[1.05] sm:text-[2.15rem]")}>
            {label}
          </span>
          <span className={cn("shrink-0 text-[13px] tabular-nums", missing ? "text-muted-foreground" : "text-white/70")}>
            {String(step).padStart(2, "0")}
          </span>
        </figcaption>
      </div>
    </figure>
  );
}

function FeatureImage({
  src,
  alt,
  width,
  height,
  className,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative mx-auto w-full overflow-hidden rounded-3xl",
        className,
      )}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className="absolute inset-0 h-full w-full rounded-3xl object-left object-cover"
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </div>
  );
}

/** Sticky stacked feature cards — each covers the previous as you scroll. */
export function FeatureBlocks() {
  const t = useTranslations("landing.features");

  return (
    <section
      id="features"
      className="relative mx-auto w-full max-w-[1440px] scroll-mt-42 px-3 sm:px-5"
    >
      {FEATURE_IDS.map((id, index) => {
        const meta = FEATURE_META[id];
        const points = t.raw(`${id}.points`) as string[];
        const top = `calc(${4.5 + index * 0.85}rem + env(safe-area-inset-top))`;

        return (
          <article
            key={id}
            className={cn(
              meta.kind === "skills" ? "relative mb-2 sm:mb-3" : "sticky mb-2 sm:mb-3",
              landIsland,
              "px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14",
            )}
            style={{ top, zIndex: index + 1 }}
          >
            <div
              className={cn(
                "grid items-center gap-8",
                meta.grid,
                meta.reverse && "lg:[&>*:first-child]:order-2",
              )}
            >
              <div className="min-w-0">
                <h3
                  className={cn(
                    landSerif,
                    "max-w-[16ch] text-[2.15rem] leading-[1.08] sm:text-[2.75rem] lg:text-[3.1rem]",
                  )}
                >
                  {t(`${id}.title`)}
                </h3>
                <ul className="mt-7 space-y-3.5">
                  {points.map((point) => (
                    <li
                      key={point}
                      className="flex gap-3 text-[15px] leading-relaxed text-[#050038]/65 dark:text-muted-foreground sm:text-base"
                    >
                      <span
                        aria-hidden
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-[#050038]/35 dark:bg-muted-foreground/50"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                {meta.kind === "skills" ? (
                  <div className="mt-9 flex flex-wrap gap-2">
                    <Button asChild className={contrastButton}>
                      <a
                        href="/studio"
                        onClick={() =>
                          trackEvent("landing_cta_click", { place: "feature_assistant" })
                        }
                      >
                        {t("assistant.cta")}
                      </a>
                    </Button>
                    <Button asChild className={contrastButton}>
                      <a
                        href="/studio/browse"
                        onClick={() =>
                          trackEvent("landing_cta_click", { place: "feature_assistant_community" })
                        }
                      >
                        {t("assistant.browse")}
                      </a>
                    </Button>
                  </div>
                ) : (
                  <Button
                    asChild
                    className="mt-9 h-12 rounded-full bg-[#050038] px-6 text-[15px] font-medium text-white hover:bg-[#050038]/90 dark:bg-foreground dark:text-background"
                  >
                    <a
                      href={meta.href}
                      onClick={() =>
                        trackEvent("landing_cta_click", { place: meta.place })
                      }
                    >
                      {t(`${id}.cta`)}
                    </a>
                  </Button>
                )}
              </div>

              {meta.kind === "skills" ? (
                <ol className={cn("mt-6 flex flex-col gap-6 sm:gap-8", meta.visual)}>
                  {ASSISTANT_SKILLS.map((skill, step) => (
                    <li key={skill}>
                      <SkillCard
                        src={`/landing/ai_change/${skill}.mp4`}
                        label={t(`assistant.skills.${skill}`)}
                        step={step + 1}
                      />
                    </li>
                  ))}
                </ol>
              ) : meta.kind === "mobile" ? (
                <MobileStudioVisual
                  alt={t(`${id}.alt`)}
                  className={meta.visual}
                />
              ) : meta.kind === "image" ? (
                <FeatureImage
                  src={meta.src}
                  alt={t(`${id}.alt`)}
                  width={meta.width}
                  height={meta.height}
                  className={meta.visual}
                />
              ) : null}
            </div>
          </article>
        );
      })}
      <div className="h-[22vh]" aria-hidden />
    </section>
  );
}
