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
    <section className="mt-10">
      <div className="mb-4 flex items-center justify-between gap-4">
        <Skeleton className="h-6 w-36 rounded-md" />
        <Skeleton className="h-9 w-28 rounded-md" />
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
        <Skeleton className="mx-auto mb-5 h-7 w-[min(100%,16rem)] rounded-md sm:mb-6 sm:h-8 sm:w-[20rem]" />
        <Skeleton className="h-[6.75rem] w-full rounded-3xl sm:h-[7.25rem]" />
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-6">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton
              key={i}
              className="h-9 w-[5.5rem] rounded-full sm:w-24"
            />
          ))}
        </div>
      </div>

      <TemplateStripSkeleton />
      <TemplateStripSkeleton />
    </div>
  );
}
