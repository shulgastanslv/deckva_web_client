"use client";

import { studioBoardClass } from "@/components/studio/browse/studio-board-layout";
import { studioPromptWidthClass } from "@/components/studio/ui/studio-content";
import { Skeleton } from "@/components/ui/skeleton";
import { HOME_TEMPLATE_STRIP_COUNT } from "@/lib/studio/featured-by-deckva";
import { cn } from "@/lib/utils";

function CardSkeleton() {
  return (
    <div className="flex flex-col gap-2.5">
      <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
      <Skeleton className="h-4 w-3/4 rounded-md" />
    </div>
  );
}

function TemplateStripSkeleton() {
  return (
    <section className="mt-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <Skeleton className="h-6 w-36 rounded-md" />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-28 rounded-md" />
          <Skeleton className="h-9 w-28 rounded-md" />
        </div>
      </div>
      <div className={studioBoardClass()}>
        {Array.from({ length: HOME_TEMPLATE_STRIP_COUNT }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}

export function StudioHomeSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("pointer-events-none select-none", className)}
      aria-hidden
    >
      <div className={studioPromptWidthClass}>
        <Skeleton className="mx-auto mb-5 h-9 w-[min(100%,18rem)] rounded-md sm:mb-6 sm:h-10 sm:w-[22rem]" />
        <Skeleton className="h-[7.25rem] w-full rounded-3xl sm:h-[8rem]" />
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton
              key={i}
              className="h-9 w-[5.5rem] rounded-full sm:w-24"
            />
          ))}
        </div>
      </div>

      <TemplateStripSkeleton />

      <section className="mt-10">
        <Skeleton className="mb-4 h-6 w-44 rounded-md" />
        <div className={studioBoardClass()}>
          {Array.from({ length: HOME_TEMPLATE_STRIP_COUNT }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <Skeleton className="h-6 w-28 rounded-md" />
          <Skeleton className="h-9 w-20 rounded-md" />
        </div>
        <div className={studioBoardClass()}>
          {Array.from({ length: 7 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
