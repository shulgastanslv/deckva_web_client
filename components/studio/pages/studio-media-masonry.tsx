"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const GAP = 8;

/** Media library sits beside two rails, so 6 columns start a bit earlier. */
export function mediaColumnCountForWidth(width: number) {
  if (width < 360) return 2;
  if (width < 500) return 3;
  if (width < 640) return 4;
  if (width < 760) return 5;
  return 6;
}

function useMasonryColumns() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(6);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const sync = () => setColumns(mediaColumnCountForWidth(host.clientWidth));
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return { hostRef, columns };
}

export function StudioMediaMasonry<T extends { id: string }>({
  items,
  renderItem,
  className,
}: {
  items: T[];
  renderItem: (
    item: T,
    onRatio: (width: number, height: number) => void,
    ratio: number,
  ) => ReactNode;
  className?: string;
}) {
  const { hostRef, columns } = useMasonryColumns();
  const [ratios, setRatios] = useState<Record<string, { w: number; h: number }>>(
    {},
  );

  const packed = useMemo(() => {
    const cols: T[][] = Array.from({ length: columns }, () => []);
    const heights = Array.from({ length: columns }, () => 0);
    for (const item of items) {
      const measured = ratios[item.id];
      const ratio =
        measured && measured.w > 0 && measured.h > 0
          ? measured.w / measured.h
          : 1;
      let target = 0;
      for (let i = 1; i < columns; i += 1) {
        if (heights[i]! < heights[target]!) target = i;
      }
      cols[target]!.push(item);
      heights[target]! += 1 / Math.max(ratio, 0.35) + GAP / 240;
    }
    return cols;
  }, [columns, items, ratios]);

  return (
    <div
      ref={hostRef}
      className={cn("flex w-full items-start gap-2", className)}
    >
      {packed.map((column, columnIndex) => (
        <div
          key={`col-${columnIndex}`}
          className="flex min-w-0 flex-1 flex-col gap-2"
        >
          {column.map((item) => {
            const measured = ratios[item.id];
            const ratio =
              measured && measured.w > 0 && measured.h > 0
                ? measured.w / measured.h
                : 1;
            return (
              <div key={item.id} className="min-w-0">
                {renderItem(
                  item,
                  (width, height) => {
                    setRatios((prev) => {
                      const current = prev[item.id];
                      if (
                        current &&
                        current.w === width &&
                        current.h === height
                      ) {
                        return prev;
                      }
                      return { ...prev, [item.id]: { w: width, h: height } };
                    });
                  },
                  ratio,
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

const SKELETON_RATIOS = [
  3 / 4,
  1,
  4 / 5,
  3 / 4,
  5 / 4,
  1,
  3 / 4,
  4 / 5,
  1,
  3 / 4,
  5 / 4,
  4 / 5,
];

export function StudioMediaMasonrySkeleton({
  className,
}: {
  className?: string;
}) {
  const { hostRef, columns } = useMasonryColumns();
  const packed = Array.from({ length: columns }, () => [] as number[]);
  const heights = Array.from({ length: columns }, () => 0);
  SKELETON_RATIOS.forEach((ratio, index) => {
    let target = 0;
    for (let i = 1; i < columns; i += 1) {
      if (heights[i]! < heights[target]!) target = i;
    }
    packed[target]!.push(index);
    heights[target]! += 1 / Math.max(ratio, 0.35) + GAP / 240;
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
            <Skeleton
              key={index}
              className="w-full rounded-xl bg-muted/60"
              style={{ aspectRatio: String(SKELETON_RATIOS[index]) }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
