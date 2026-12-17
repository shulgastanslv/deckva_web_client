"use client";

import Image from "next/image";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export const STUDIO_EMPTY_ILLUSTRATIONS = {
  /** General “nothing here” — chats, library, assets, trash… */
  spark: "/brand-kit/empty-spark.png",
  /** No brand kit yet. */
  deck: "/brand-kit/empty-deck.png",
} as const;

export type StudioEmptyIllustration = keyof typeof STUDIO_EMPTY_ILLUSTRATIONS;

/** Gamma-like centered empty state with clay brand illustration. */
export function StudioEmptyState({
  illustration = "spark",
  title,
  description,
  action,
  className,
}: {
  illustration?: StudioEmptyIllustration;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  const src = STUDIO_EMPTY_ILLUSTRATIONS[illustration];

  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center",
        className,
      )}
    >
      <Image
        src={src}
        alt=""
        width={512}
        height={512}
        quality={95}
        sizes="(max-width: 640px) 40vw, 160px"
        priority={false}
        className="size-[min(100%,10rem)] select-none object-contain"
        draggable={false}
      />
      <div className="max-w-md space-y-1.5">
        <h2 className="text-[22px] font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {description ? (
          <p className="text-[13px] text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="mt-1 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}
