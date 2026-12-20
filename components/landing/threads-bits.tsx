"use client";

import { useEffect, useState } from "react";
import { BookmarkIcon as Bookmark } from "@/components/icons/bookmark";
import { BarChartIcon as ChartNoAxesColumn } from "@/components/icons/bar-chart";
import { HeartIcon as Heart } from "@/components/icons/heart";
import { MessageCircleIcon as MessageCircle } from "@/components/icons/message-circle";
import { RepeatIcon as Repeat2 } from "@/components/icons/repeat";
import { SendIcon as Send } from "@/components/icons/send";

import { cn } from "@/lib/utils";

/** One size for status / header / tab / action chrome icons. */
export const chromeIcon = "size-5 shrink-0 opacity-90";

export function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return reduce;
}

export function useMediaIndex(count: number, enabled: boolean, start = 0) {
  const reduce = usePrefersReducedMotion();
  const [index, setIndex] = useState(start % Math.max(count, 1));

  useEffect(() => {
    if (reduce || !enabled || count <= 1) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, 3200);
    return () => window.clearInterval(id);
  }, [reduce, enabled, count]);

  return index;
}

export function formatCount(value?: number | string) {
  if (value === undefined || value === null || value === "") return null;
  return typeof value === "number" ? String(value) : value;
}

export function Avatar({
  src,
  name,
  size = "md",
  follow,
}: {
  src?: string;
  name: string;
  size?: "sm" | "md" | "xs";
  follow?: boolean;
}) {
  // ~28–32px avatar — phone chrome density
  const dim =
    size === "xs" ? "size-5" : size === "sm" ? "size-6" : "size-[28px]";
  const initial = name.slice(0, 1).toUpperCase();

  return (
    <div className={cn("relative shrink-0", dim)}>
      <div className={cn("overflow-hidden rounded-full bg-neutral-200", dim)}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[9px] font-medium text-neutral-500">
            {initial}
          </span>
        )}
      </div>
      {follow ? (
        <span className="absolute -bottom-0.5 -right-0.5 flex size-2.5 items-center justify-center rounded-full bg-[#0095f6] ring-[1.5px] ring-white">
          <span className="relative size-1.5" aria-hidden>
            <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white" />
            <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white" />
          </span>
        </span>
      ) : null}
    </div>
  );
}

export function MediaCarousel({
  media,
  index,
  priority = false,
}: {
  media: string[];
  index: number;
  /** Eager-load the active frame (hero LCP). */
  priority?: boolean;
}) {
  const frame = media[index % media.length];
  const n = index % media.length;
  const single = media.length === 1;
  const eager = priority && n === 0;

  return (
    <div className="relative mt-1.5 aspect-[4/5] w-full overflow-hidden rounded-[12px] bg-neutral-100">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={frame}
        src={frame}
        alt=""
        width={640}
        height={800}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : "low"}
        className="absolute inset-0 h-full w-full object-contain"
      />
      {!single ? (
        <>
          <span className="absolute left-1.5 top-1.5 rounded-full bg-black/45 px-1.5 py-[2px] text-[8px] font-medium tabular-nums leading-none text-white">
            {n + 1}/{media.length}
          </span>
          <div className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-[3px]">
            {media.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "size-[3.5px] rounded-full transition-colors",
                  i === n ? "bg-white" : "bg-white/40",
                )}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

export function ActionRow({
  likes,
  replies,
  reposts,
  liked,
  trailing = "bookmark",
  compact,
}: {
  likes?: string | null;
  replies?: string | null;
  reposts?: string | null;
  liked?: boolean;
  trailing?: "bookmark" | "insights" | "none";
  compact?: boolean;
}) {
  const gap = compact ? "gap-3" : "gap-3.5";
  const text = "text-[11px] font-normal tabular-nums";

  return (
    <div className={cn("mt-2 flex items-center text-neutral-600", gap)}>
      <span
        className={cn("flex items-center gap-1", liked && "text-[#ff3040]")}
      >
        <Heart
          className={cn(
            chromeIcon,
            liked && "fill-[#ff3040] text-[#ff3040] opacity-100",
          )}
          active={liked}
        />
        {likes ? <span className={text}>{likes}</span> : null}
      </span>
      <span className="flex items-center gap-1">
        <MessageCircle className={chromeIcon} />
        {replies ? <span className={text}>{replies}</span> : null}
      </span>
      <span className="flex items-center gap-1">
        <Repeat2 className={chromeIcon} />
        {reposts ? <span className={text}>{reposts}</span> : null}
      </span>
      <Send className={chromeIcon} />
      {trailing === "insights" ? (
        <ChartNoAxesColumn className={cn(chromeIcon, "ml-auto")} />
      ) : trailing === "bookmark" ? (
        <Bookmark className={cn(chromeIcon, "ml-auto")} />
      ) : null}
    </div>
  );
}

export function TranslateLink() {
  return (
    <button
      type="button"
      className="ml-1 text-[12px] font-normal text-neutral-400"
    >
      Translate
    </button>
  );
}
