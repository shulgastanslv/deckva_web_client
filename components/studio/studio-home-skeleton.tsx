"use client";

import { useEffect, useRef, useState } from "react";

import { columnCountForWidth } from "@/components/studio/public-works-masonry";
import { Skeleton } from "@/components/ui/skeleton";
import { controlH, controlSize } from "@/components/ui/control";
import { cn } from "@/lib/utils";

const CHIP_WIDTHS = [
  "w-[5.75rem]",
  "w-[6.5rem]",
  "w-[5.25rem]",
  "w-[6.25rem]",
  "w-[5.5rem]",
  "w-[6.75rem]",
  "w-[5.75rem]",
  "w-[6rem]",
] as const;

const MASONRY_RATIOS = [
  3 / 4,
  1,
  4 / 5,
  3 / 4,
  5 / 4,
  1,
  3 / 4,
  4 / 5,
  3 / 4,
  1,
] as const;

export function StudioHomeMasonrySkeleton({
  className,
}: {
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(6);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const sync = () => setColumns(columnCountForWidth(host.clientWidth));
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  const packed = Array.from({ length: columns }, () => [] as number[]);
  const heights = Array.from({ length: columns }, () => 0);
  MASONRY_RATIOS.forEach((ratio, index) => {
    let target = 0;
    for (let i = 1; i < columns; i += 1) {
      if (heights[i]! < heights[target]!) target = i;
    }
    packed[target]!.push(index);
    heights[target]! += 1 / Math.max(ratio, 0.35) + 72 / 240 + 8 / 240;
  });

  return (
    <div
      ref={hostRef}
      className={cn("flex w-full items-start gap-2", className)}
      aria-hidden
    >
      {packed.map((column, columnIndex) => (
        <div
          key={`col-${columnIndex}`}
          className="flex min-w-0 flex-1 flex-col gap-2"
        >
          {column.map((index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl"
            >
              <Skeleton
                className="w-full rounded-xl bg-muted/60"
                style={{ aspectRatio: String(MASONRY_RATIOS[index]) }}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function StudioHomeSkeleton() {
  const desktopRows = [CHIP_WIDTHS.slice(0, 6), CHIP_WIDTHS.slice(6, 8)];
  const phoneRows = [CHIP_WIDTHS.slice(0, 4), CHIP_WIDTHS.slice(4, 7)];

  return (
    <div className="flex w-full min-w-0 flex-col items-stretch px-4 pt-2 pb-10 sm:px-6 md:items-center md:px-8 md:pt-8">
      <div className="mx-auto flex w-full min-w-0 max-w-[48rem] flex-col items-start px-0 sm:items-center sm:px-4">
        <Skeleton className="mb-4 size-[8.25rem] rounded-[1.35rem] bg-muted/60 sm:mb-5 sm:size-[7.75rem]" />
        <div className="mb-3 flex w-full justify-start sm:mb-4 sm:justify-center">
          <Skeleton className="h-[20px] w-[min(100%,11.5rem)] sm:h-[24px] sm:w-[13.5rem]" />
        </div>

        <div className="box-border flex w-full min-w-0 flex-col gap-3 rounded-3xl border border-border/50 bg-muted/20 px-3 py-3.5 dark:border-border/50 dark:bg-muted/40 sm:px-3.5 sm:py-4">
          <div className="relative min-w-0 w-full px-0.5 sm:min-h-6 sm:py-1">
            <Skeleton className="h-6 w-full rounded-md bg-muted/70" />
          </div>
          <div className="flex w-full min-w-0 items-center gap-1 sm:gap-1.5">
            <Skeleton className={cn(controlSize, "shrink-0 rounded-full")} />
            <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
              <Skeleton className="h-8 w-[5.5rem] rounded-full sm:w-[6.75rem]" />
              <Skeleton className={cn(controlSize, "shrink-0 rounded-full")} />
              <Skeleton className={cn(controlSize, "shrink-0 rounded-full")} />
            </div>
          </div>
        </div>

        <div className="mt-4 flex w-full min-w-0 flex-col items-stretch gap-2 sm:mt-5 sm:items-center">
          <div className="hidden w-full min-w-0 flex-col items-center gap-1.5 px-0.5 sm:flex sm:gap-2 sm:px-0">
            {desktopRows.map((row, rowIndex) => (
              <div
                key={rowIndex === 0 ? "styles-row-top" : "styles-row-bottom"}
                className="flex w-full min-w-0 flex-nowrap items-center justify-center gap-1.5 sm:gap-2"
              >
                {row.map((width, index) => (
                  <Skeleton
                    key={`${rowIndex}-${index}`}
                    className={cn("h-[34px] rounded-full sm:h-[38px]", width)}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="flex w-full min-w-0 flex-col items-stretch gap-2 px-0 sm:hidden">
            {phoneRows.map((row, rowIndex) => (
              <div
                key={rowIndex === 0 ? "phone-top" : "phone-bottom"}
                className="flex w-full min-w-0 flex-nowrap items-center justify-start gap-1.5"
              >
                {row.map((_, index) => (
                  <Skeleton
                    key={`${rowIndex}-${index}`}
                    className="h-9 w-[calc((100%-1.125rem)/4)] rounded-full"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="@container mt-6 w-full max-w-[88rem] sm:mt-4">
        <Skeleton className="mb-3 h-6 w-28 rounded-md" />
        <div className="grid grid-cols-2 gap-2.5 @min-[32rem]:grid-cols-3 @min-[32rem]:gap-2 @min-[44rem]:grid-cols-6 @min-[70rem]:gap-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-[7.5rem] rounded-md @min-[32rem]:h-[5.5rem] @min-[64rem]:h-16 @min-[70rem]:h-[4.5rem]" />
          ))}
        </div>
        <Skeleton className="mt-5 h-80 rounded-2xl @min-[44rem]:mt-6 @min-[44rem]:h-52 @min-[44rem]:min-h-[17cqw]" />
        <Skeleton className={cn(controlH, "mt-6 mb-3 w-full max-w-md rounded-md sm:mt-8")} />
        <StudioHomeMasonrySkeleton />
      </section>
    </div>
  );
}
