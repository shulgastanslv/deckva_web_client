"use client";

import { studioPromptWidthClass } from "@/components/studio/ui/studio-content";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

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
    </div>
  );
}