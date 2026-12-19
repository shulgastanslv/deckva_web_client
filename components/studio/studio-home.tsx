"use client";

import { useEffect, useRef, useState } from "react";

import { OverlayScroll } from "@/components/ui/overlay-scroll";
import { StudioPromptInput } from "@/components/studio/studio-prompt-input";
import { StudioHomeSkeleton } from "@/components/studio/studio-home-skeleton";
import { StudioPublicMasonry } from "@/components/studio/studio-public-masonry";
import {
  useAiStylesQuery,
  usePublicFeedInfiniteQuery,
} from "@/lib/studio/query-hooks";

const HOME_FEED_PAGE = 24;

export function StudioHome() {
  const feedQuery = usePublicFeedInfiniteQuery(HOME_FEED_PAGE);
  const stylesQuery = useAiStylesQuery();
  const showSkeleton = feedQuery.isPending || stylesQuery.isPending;
  const heroRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [dockHost, setDockHost] = useState<HTMLDivElement | null>(null);
  const [docked, setDocked] = useState(false);

  useEffect(() => {
    if (showSkeleton) {
      setDocked(false);
      return;
    }
    const hero = heroRef.current;
    if (!viewport || !hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setDocked(!entry?.isIntersecting);
      },
      { root: viewport, threshold: 0.08 },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [showSkeleton, viewport]);

  return (
    <div className="relative h-full min-h-0 min-w-0">
      <OverlayScroll
        className="h-full min-h-0 min-w-0"
        onViewport={setViewport}
      >
        {showSkeleton ? (
          <StudioHomeSkeleton />
        ) : (
          <div className="flex min-w-0 w-full flex-col items-center px-4 pb-24 pt-10 sm:px-6 sm:pt-16 md:px-8 md:pt-20">
            <div ref={heroRef} className="w-full">
              <StudioPromptInput docked={docked} dockHost={dockHost} />
            </div>
            <StudioPublicMasonry scrollRoot={viewport} />
          </div>
        )}
      </OverlayScroll>
      <div
        ref={setDockHost}
        className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center px-4 sm:px-6 md:bottom-6 md:px-8"
      />
    </div>
  );
}
