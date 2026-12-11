"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import type { CommunityBrowseFilters } from "@/components/studio/browse/community-browse-filters";
import { ChevronLeftIcon as ChevronLeft } from "@/components/icons/chevron-left";
import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import {
  InstagramIcon,
  ThreadsIcon,
} from "@/components/landing/brand-icons";
import { StudioSectionHeader } from "@/components/studio/ui/studio-section-header";
import { COMMUNITY_CATEGORIES } from "@/lib/community/categories";
import { cn } from "@/lib/utils";

type ExploreDef = {
  id: string;
  from: string;
  to: string;
  accent: string;
};

/**
 * Soft Canva-like pastels. Dark mode stays readable but not neon.
 * `accent` tints the mini mock on the right.
 */
const CATEGORY_STYLE: Record<
  string,
  { from: string; to: string; accent: string }
> = {
  Instagram: {
    from: "from-[#ffd0e4]",
    to: "to-[#fff0f6]",
    accent: "from-[#f58529] via-[#dd2a7b] to-[#8134af]",
  },
  Threads: {
    from: "from-[#e8e6e3]",
    to: "to-[#f7f6f4]",
    accent: "from-zinc-700 to-zinc-500",
  },
  Business: {
    from: "from-[#cfe8ff]",
    to: "to-[#eef6ff]",
    accent: "from-sky-400 to-blue-500",
  },
  Startup: {
    from: "from-[#c8f3ec]",
    to: "to-[#e8faf6]",
    accent: "from-teal-400 to-cyan-500",
  },
  Marketing: {
    from: "from-[#ffe0b8]",
    to: "to-[#fff2df]",
    accent: "from-amber-400 to-orange-500",
  },
  Sales: {
    from: "from-[#ffd6c8]",
    to: "to-[#ffeee6]",
    accent: "from-rose-400 to-orange-400",
  },
  Product: {
    from: "from-[#d4e0ff]",
    to: "to-[#eef2ff]",
    accent: "from-indigo-400 to-sky-400",
  },
  SaaS: {
    from: "from-[#d9e8ff]",
    to: "to-[#f0f6ff]",
    accent: "from-blue-400 to-indigo-400",
  },
  Tech: {
    from: "from-[#d0e8ff]",
    to: "to-[#ebf5ff]",
    accent: "from-sky-500 to-cyan-400",
  },
  AI: {
    from: "from-[#e6d6ff]",
    to: "to-[#f5eeff]",
    accent: "from-violet-400 to-fuchsia-400",
  },
  Design: {
    from: "from-[#ffd0e0]",
    to: "to-[#fff0f5]",
    accent: "from-fuchsia-400 to-pink-400",
  },
  Creative: {
    from: "from-[#ffe0c4]",
    to: "to-[#fff3e6]",
    accent: "from-orange-400 to-amber-300",
  },
  Branding: {
    from: "from-[#edd6ff]",
    to: "to-[#f8efff]",
    accent: "from-purple-400 to-violet-400",
  },
  Content: {
    from: "from-[#d4f0de]",
    to: "to-[#eefaf2]",
    accent: "from-emerald-400 to-teal-400",
  },
  Copywriting: {
    from: "from-[#fff0c4]",
    to: "to-[#fff9e4]",
    accent: "from-yellow-400 to-amber-400",
  },
  "Social media": {
    from: "from-[#ffd4ea]",
    to: "to-[#fff0f7]",
    accent: "from-pink-400 to-rose-400",
  },
  "Personal brand": {
    from: "from-[#e0d4ff]",
    to: "to-[#f3eeff]",
    accent: "from-violet-400 to-indigo-400",
  },
  Creator: {
    from: "from-[#ffd4cc]",
    to: "to-[#ffeee9]",
    accent: "from-rose-400 to-orange-400",
  },
  Education: {
    from: "from-[#d6e2ff]",
    to: "to-[#eef3ff]",
    accent: "from-indigo-400 to-blue-400",
  },
  "How-to": {
    from: "from-[#e0f5c4]",
    to: "to-[#f3fbe4]",
    accent: "from-lime-400 to-green-500",
  },
  Career: {
    from: "from-[#d4e6ff]",
    to: "to-[#eef5ff]",
    accent: "from-blue-500 to-sky-400",
  },
  Freelance: {
    from: "from-[#c8f0e6]",
    to: "to-[#e8faf4]",
    accent: "from-teal-400 to-emerald-400",
  },
  Finance: {
    from: "from-[#d0f0dc]",
    to: "to-[#eaf8f0]",
    accent: "from-emerald-500 to-green-400",
  },
  Investing: {
    from: "from-[#c8ecdc]",
    to: "to-[#e6f7f0]",
    accent: "from-teal-500 to-emerald-400",
  },
  Health: {
    from: "from-[#d0f2ec]",
    to: "to-[#ebfaf6]",
    accent: "from-teal-400 to-cyan-400",
  },
  Fitness: {
    from: "from-[#ffd8cc]",
    to: "to-[#fff0ea]",
    accent: "from-orange-500 to-rose-400",
  },
  Lifestyle: {
    from: "from-[#ffe0ee]",
    to: "to-[#fff4f9]",
    accent: "from-pink-400 to-fuchsia-400",
  },
  Personal: {
    from: "from-[#e8dcff]",
    to: "to-[#f6f0ff]",
    accent: "from-purple-400 to-violet-300",
  },
  Travel: {
    from: "from-[#cfe8ff]",
    to: "to-[#ebf5ff]",
    accent: "from-sky-400 to-blue-400",
  },
  Food: {
    from: "from-[#ffe2b8]",
    to: "to-[#fff4e2]",
    accent: "from-amber-400 to-orange-400",
  },
  Fashion: {
    from: "from-[#ffd0e4]",
    to: "to-[#fff0f6]",
    accent: "from-rose-400 to-pink-300",
  },
  Beauty: {
    from: "from-[#ffd6ea]",
    to: "to-[#fff2f8]",
    accent: "from-fuchsia-400 to-rose-300",
  },
  Parenting: {
    from: "from-[#ffe6c8]",
    to: "to-[#fff6e8]",
    accent: "from-amber-300 to-yellow-400",
  },
  Productivity: {
    from: "from-[#d4e6ff]",
    to: "to-[#eef5ff]",
    accent: "from-blue-400 to-indigo-400",
  },
  Mindset: {
    from: "from-[#e0d4ff]",
    to: "to-[#f3eeff]",
    accent: "from-violet-400 to-purple-400",
  },
  News: {
    from: "from-[#e4e2df]",
    to: "to-[#f5f4f2]",
    accent: "from-stone-500 to-zinc-400",
  },
  Events: {
    from: "from-[#ffd0e0]",
    to: "to-[#fff0f5]",
    accent: "from-pink-500 to-rose-400",
  },
  Community: {
    from: "from-[#d0e6ff]",
    to: "to-[#ebf4ff]",
    accent: "from-sky-400 to-blue-500",
  },
  Other: {
    from: "from-[#e8e6e3]",
    to: "to-[#f7f6f4]",
    accent: "from-zinc-400 to-stone-400",
  },
};

const EXPLORE_CARDS: ExploreDef[] = (() => {
  const pinned = ["Instagram", "Threads"] as const;
  const rest = COMMUNITY_CATEGORIES.filter(
    (id) => id !== "Instagram" && id !== "Threads",
  );
  return [...pinned, ...rest].map((id) => {
    const style = CATEGORY_STYLE[id] ?? CATEGORY_STYLE.Other!;
    return { id, from: style.from, to: style.to, accent: style.accent };
  });
})();

const CARD_WIDTH = "w-[min(12.5rem,62vw)] sm:w-[12rem]";
const NAV_BTN =
  "absolute top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-zinc-800 shadow-[0_2px_10px_rgba(0,0,0,0.12)] transition-colors hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800";

/** Floating product tile — same shell as Canva’s right-side mock. */
function MockTile({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "relative block overflow-hidden rounded-[12px]",
        className,
      )}
    >
      {children}
    </span>
  );
}

function SlideFace({
  accent,
  lines = 2,
}: {
  accent: string;
  lines?: number;
}) {
  return (
    <span className="flex size-full flex-col gap-1.5 p-2.5">
      <span
        className={cn("h-[42%] w-full rounded-md bg-gradient-to-br", accent)}
      />
      {Array.from({ length: lines }, (_, i) => (
        <span
          key={i}
          className="h-1 rounded-full bg-zinc-200 dark:bg-zinc-700"
          style={{ width: `${88 - i * 18}%` }}
        />
      ))}
    </span>
  );
}

/** Mini carousel stack — default for most Deckva niches. */
function CarouselMock({ accent }: { accent: string }) {
  return (
    <span className="relative isolate h-[4.75rem] w-[3.6rem]">
      <span
        aria-hidden
        className="absolute top-1.5 left-2 h-[4.1rem] w-[3.1rem] rotate-[7deg] rounded-[10px] bg-white/70 shadow-sm ring-1 ring-black/5 dark:bg-zinc-800/80"
      />
      <MockTile className="absolute inset-0">
        <SlideFace accent={accent} />
      </MockTile>
    </span>
  );
}

function PhoneMock({ accent }: { accent: string }) {
  return (
    <MockTile className="flex h-[5rem] w-[2.85rem] flex-col">
      <span className="mx-auto mt-1.5 h-1 w-3 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      <span className="relative mx-1 mt-1.5 min-h-0 flex-1 overflow-hidden rounded-[6px]">
        <span className={cn("absolute inset-0 bg-gradient-to-br", accent)} />
      </span>
      <span className="mx-auto my-1.5 h-1 w-3 rounded-full bg-zinc-200 dark:bg-zinc-700" />
    </MockTile>
  );
}

function DocMock({ accent }: { accent: string }) {
  return (
    <MockTile className="flex h-[4.75rem] w-[3.7rem] flex-col p-2">
      <span className={cn("mb-2 h-5 w-full rounded-md bg-gradient-to-r", accent)} />
      <span className="h-1 w-[92%] rounded-full bg-zinc-200 dark:bg-zinc-700" />
      <span className="mt-1.5 h-1 w-[78%] rounded-full bg-zinc-200 dark:bg-zinc-700" />
      <span className="mt-1.5 h-1 w-[85%] rounded-full bg-zinc-200 dark:bg-zinc-700" />
      <span className="mt-1.5 h-1 w-[60%] rounded-full bg-zinc-200 dark:bg-zinc-700" />
    </MockTile>
  );
}

function ChartMock({ accent }: { accent: string }) {
  return (
    <MockTile className="flex h-[4.75rem] w-[3.7rem] flex-col justify-end gap-1 p-2.5">
      <span className="flex flex-1 items-end gap-1">
        <span className={cn("h-[40%] w-2 rounded-sm bg-gradient-to-t", accent)} />
        <span className={cn("h-[70%] w-2 rounded-sm bg-gradient-to-t opacity-80", accent)} />
        <span className={cn("h-[55%] w-2 rounded-sm bg-gradient-to-t opacity-90", accent)} />
        <span className={cn("h-[85%] w-2 rounded-sm bg-gradient-to-t", accent)} />
      </span>
    </MockTile>
  );
}

function SquarePostMock({ accent }: { accent: string }) {
  return (
    <MockTile className="size-[4.5rem] p-1.5">
      <span className={cn("block size-full rounded-lg bg-gradient-to-br", accent)} />
    </MockTile>
  );
}

function BrandLogoMock({ brand }: { brand: "ig" | "threads" }) {
  return (
    <MockTile className="flex size-[4.5rem] items-center justify-center">
      {brand === "ig" ? (
        <span className="relative flex size-11 items-center justify-center overflow-hidden rounded-[14px] bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af]">
          <InstagramIcon className="size-6 text-white" />
        </span>
      ) : (
        <ThreadsIcon className="size-8 text-zinc-900 dark:text-zinc-100" />
      )}
    </MockTile>
  );
}

function CategoryMock({ id, accent }: { id: string; accent: string }) {
  switch (id) {
    case "Instagram":
      return <BrandLogoMock brand="ig" />;
    case "Threads":
      return <BrandLogoMock brand="threads" />;
    case "Social media":
    case "Creator":
    case "Fashion":
    case "Beauty":
    case "Lifestyle":
      return <PhoneMock accent={accent} />;
    case "Business":
    case "Sales":
    case "Finance":
    case "Investing":
    case "Marketing":
      return <ChartMock accent={accent} />;
    case "Copywriting":
    case "Content":
    case "News":
    case "Education":
    case "How-to":
    case "Productivity":
      return <DocMock accent={accent} />;
    case "Design":
    case "Branding":
    case "Creative":
    case "Personal brand":
    case "Personal":
      return <SquarePostMock accent={accent} />;
    default:
      return <CarouselMock accent={accent} />;
  }
}

function ExploreCard({
  label,
  active,
  from,
  to,
  accent,
  onClick,
}: {
  label: string;
  active?: boolean;
  from: string;
  to: string;
  accent: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex h-[108px] shrink-0 snap-start items-stretch overflow-hidden rounded-2xl text-left transition-transform duration-200",
        "hover:scale-[0.985] active:scale-[0.97]",
        CARD_WIDTH,
        "dark:brightness-95",
        active &&
          "ring-2 ring-foreground/20 ring-offset-2 ring-offset-background",
      )}
    >
      <span
        className={cn(
          "absolute inset-0 bg-gradient-to-br dark:opacity-90",
          from,
          to,
        )}
      />
      <span className="absolute inset-0 dark:bg-black/25" />
      <span className="relative z-[1] flex min-w-0 flex-[1.1] items-center px-3.5 sm:px-4">
        <span className="line-clamp-2 text-[14px] font-semibold leading-snug tracking-tight text-zinc-900 dark:text-white">
          {label}
        </span>
      </span>
      <span className="relative z-[1] flex flex-1 items-center justify-center pr-2.5">
        <span className="origin-bottom transition-transform duration-200 group-hover:scale-[1.04] group-hover:-rotate-1">
          <CategoryMock id={label} accent={accent} />
        </span>
      </span>
    </button>
  );
}

export function CommunityExploreCards({
  filters,
  onChange,
}: {
  filters: CommunityBrowseFilters;
  onChange: (next: CommunityBrowseFilters) => void;
}) {
  const t = useTranslations("studio.browse");
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  const scrollByPage = useCallback((dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      ro.disconnect();
    };
  }, [updateScrollState]);

  return (
    <section>
      <StudioSectionHeader
        title={t("exploreTemplates")}
        hint={t("exploreTemplatesHint")}
      />
      <div className="relative">
        <div
          ref={scrollerRef}
          className="flex gap-3 overflow-x-auto overscroll-x-contain scroll-smooth pb-1 [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden"
        >
          {EXPLORE_CARDS.map((card) => (
            <ExploreCard
              key={card.id}
              label={card.id}
              from={card.from}
              to={card.to}
              accent={card.accent}
              active={filters.category === card.id}
              onClick={() =>
                onChange({
                  ...filters,
                  category:
                    filters.category === card.id ? "all" : card.id,
                })
              }
            />
          ))}
        </div>

        {canScrollLeft ? (
          <button
            type="button"
            aria-label={t("exploreScrollPrev")}
            onClick={() => scrollByPage(-1)}
            className={cn(NAV_BTN, "left-0")}
          >
            <ChevronLeft className="size-5 stroke-[1.5]" />
          </button>
        ) : null}

        {canScrollRight ? (
          <button
            type="button"
            aria-label={t("exploreScrollNext")}
            onClick={() => scrollByPage(1)}
            className={cn(NAV_BTN, "right-0")}
          >
            <ChevronRight className="size-5 stroke-[1.5]" />
          </button>
        ) : null}
      </div>
    </section>
  );
}
