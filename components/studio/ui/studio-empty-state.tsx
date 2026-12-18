"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Kept for call-site compatibility — illustrations removed. */
export type StudioEmptyIllustration =
  | "chats"
  | "brand"
  | "assets"
  | "trash"
  | "spark"
  | "deck";

export function StudioEmptyState({
  title,
  description,
  action,
  className,
}: {
  /** Ignored — illustrations removed. */
  illustration?: StudioEmptyIllustration;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-3 px-4 py-12 text-center sm:py-16",
        className,
      )}
    >
      <div className="max-w-sm space-y-1.5 sm:max-w-md">
        <h2 className="text-[20px] font-semibold tracking-tight text-foreground sm:text-[22px]">
          {title}
        </h2>
        {description ? (
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <div className="mt-1 flex w-full max-w-xs flex-col justify-center gap-2 sm:max-w-none sm:flex-row sm:flex-wrap">
          {action}
        </div>
      ) : null}
    </div>
  );
}
