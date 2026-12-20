"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { landIsland, landSerif } from "@/components/landing/landing-shell";
import { MobileStudioVisual } from "@/components/landing/mobile-studio-visual";
import { cn } from "@/lib/utils";

const FEATURE_IDS = [
  "generate",
  "edit",
  "photos",
  "crop",
  "mobile",
  "export",
] as const;

const PHOTO_TOOLS = ["remove-bg", "upscale", "effects"] as const;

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
    src: "/landing/studio/prompt.webp",
    width: 1152,
    height: 234,
    grid: "lg:grid-cols-[0.9fr_1.3fr] lg:gap-12 xl:gap-14",
    visual: "max-w-[1400px] lg:max-w-none",
  },
  photos: {
    href: "/studio",
    place: "feature_photos",
    kind: "skills",
    grid: "grid-cols-1",
    visual: "w-full max-w-none",
  },
  edit: {
    href: "/studio",
    place: "feature_edit",
    reverse: true,
    kind: "image",
    src: "/landing/studio/editor.webp",
    width: 1280,
    height: 720,
    grid: "lg:grid-cols-[1.25fr_0.9fr] lg:gap-12 xl:gap-14",
    visual: "max-w-[120rem] lg:max-w-none",
  },
  crop: {
    href: "/studio",
    place: "feature_crop",
    kind: "image",
    src: "/landing/studio/crop.webp",
    width: 580,
    height: 680,
    grid: "lg:grid-cols-[0.95fr_1.2fr] lg:gap-12 xl:gap-14",
    visual: "max-w-[22rem] sm:max-w-[26rem] lg:max-w-[30rem]",
  },
  mobile: {
    href: "/studio",
    reverse: true,
    place: "feature_mobile",
    kind: "mobile",
    grid: "lg:grid-cols-[1.05fr_0.8fr] lg:gap-12 xl:gap-12",
    // Screen ≈ photo width (400px); bezel makes outer ~28rem
    visual: "max-w-[22rem] sm:max-w-[25rem] lg:max-w-[28rem]",
  },
  export: {
    href: "#pricing",
    place: "feature_export",
    kind: "image",
    src: "/landing/studio/export.webp",
    width: 640,
    height: 440,
    grid: "lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 xl:gap-14",
    visual: "mx-auto max-w-[120rem] lg:max-w-none",
  },
};

const studioButton =
  "h-12 rounded-full bg-white px-6 text-[15px] font-medium text-[#050038] hover:bg-white/90 dark:bg-white dark:text-[#050038]";

const SKILL_SNAP_CLASS = "landing-skill-snap";

type SkillItem = { src: string; poster: string; label: string; step: number };

/** One full-viewport stop per clip. Only the visible clip mounts. */
function SkillReel({ items }: { items: SkillItem[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const activeRef = useRef(-1);
  const [active, setActive] = useState(-1);
  const [missing, setMissing] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    let frame = 0;

    const update = () => {
      frame = 0;
      const list = listRef.current;
      if (!list) return;
      const listRect = list.getBoundingClientRect();
      const vh = window.innerHeight;
      const snap = window.matchMedia("(min-width: 1024px)").matches;
      if (listRect.bottom < -vh * 0.2 || listRect.top > vh * 1.2) {
        root.classList.remove(SKILL_SNAP_CLASS);
        if (activeRef.current !== -1) {
          activeRef.current = -1;
          setActive(-1);
        }
        return;
      }

      const viewMid = vh * 0.5;
      let best = -1;
      let bestDist = Number.POSITIVE_INFINITY;
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const rect = card.getBoundingClientRect();
        if (rect.bottom < vh * 0.08 || rect.top > vh * 0.92) return;
        const dist = Math.abs(rect.top + rect.height / 2 - viewMid);
        if (dist < bestDist) {
          bestDist = dist;
          best = index;
        }
      });

      if (!reduce && snap && best !== -1) root.classList.add(SKILL_SNAP_CLASS);
      else root.classList.remove(SKILL_SNAP_CLASS);

      if (best !== activeRef.current) {
        activeRef.current = best;
        setActive(best);
      }
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      root.classList.remove(SKILL_SNAP_CLASS);
    };
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (!reduce && index === active) void video.play().catch(() => undefined);
      else video.pause();
    });
  }, [active]);

  return (
    <ol ref={listRef} className="flex flex-col gap-3 lg:gap-0">
      {items.map((item, index) => {
        // Only the active clip mounts — neighbors stay on lightweight posters.
        const showVideo = active === index && !missing[index];
        return (
          <li
            key={item.src}
            ref={(node) => {
              cardRefs.current[index] = node;
            }}
            className="flex scroll-mt-24 items-center lg:h-[calc(100svh-6rem)] lg:snap-start lg:snap-always"
          >
            <figure className="relative isolate mx-auto w-full min-w-0 overflow-hidden rounded-3xl bg-white lg:max-w-[calc((100svh-11rem)*16/9)] dark:bg-black">
              <div className="relative aspect-video">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.poster}
                  alt=""
                  width={1280}
                  height={720}
                  className="absolute inset-0 h-full w-full object-contain"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
                {showVideo ? (
                  <video
                    ref={(node) => {
                      videoRefs.current[index] = node;
                    }}
                    src={item.src}
                    poster={item.poster}
                    className="absolute inset-0 h-full w-full object-contain"
                    aria-label={item.label}
                    muted
                    loop
                    playsInline
                    preload="none"
                    disablePictureInPicture
                    disableRemotePlayback
                    onError={() =>
                      setMissing((current) => ({ ...current, [index]: true }))
                    }
                  />
                ) : null}
              </div>
              <figcaption className="flex items-center justify-between gap-4 px-6 py-4 sm:px-8">
                <span className={cn(landSerif, "text-xl sm:text-3xl")}>{item.label}</span>
                <span className="text-[13px] tabular-nums text-muted-foreground">
                  {String(item.step).padStart(2, "0")}
                </span>
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ol>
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
        className="absolute inset-0 h-full w-full rounded-3xl object-center object-cover"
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
      className="relative mx-auto mt-2 w-full max-w-[1440px] scroll-mt-20 px-3 sm:mt-3 sm:px-5"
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
            style={
              meta.kind === "skills"
                ? { zIndex: index + 1 }
                : { top, zIndex: index + 1 }
            }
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
                  <Button asChild className={cn(studioButton, "mt-9")}>
                    <a href="/studio">{t("photos.cta")}</a>
                  </Button>
                ) : (
                  <Button
                    asChild
                    className={cn(
                      meta.href === "/studio"
                        ? studioButton
                        : "h-12 rounded-full bg-[#050038] px-6 text-[15px] font-medium text-white hover:bg-[#050038]/90 dark:bg-foreground dark:text-background",
                      "mt-9",
                    )}
                  >
                    <a href={meta.href}>{t(`${id}.cta`)}</a>
                  </Button>
                )}
              </div>

              {meta.kind === "skills" ? (
                <SkillReel
                  items={PHOTO_TOOLS.map((skill, step) => ({
                    src: `/landing/studio/${skill}.mp4`,
                    poster: `/landing/studio/${skill}.webp`,
                    label: t(`photos.skills.${skill}`),
                    step: step + 1,
                  }))}
                />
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
