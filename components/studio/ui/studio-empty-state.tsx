"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const EMPTY_IMAGES = {
  brand: "/brand-kit/carousels/palette.webp",
  deck: "/brand-kit/carousels/palette.webp",
  search: "/brand-kit/carousels/type.webp",
} as const;

export type StudioEmptyIllustration =
  | "chats"
  | "brand"
  | "assets"
  | "trash"
  | "spark"
  | "deck"
  | "search";

export function StudioEmptyState({
  illustration,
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
  const src =
    illustration && illustration in EMPTY_IMAGES
      ? EMPTY_IMAGES[illustration as keyof typeof EMPTY_IMAGES]
      : undefined;

  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-3 px-4 py-12 text-center sm:py-16",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={160}
          height={200}
          draggable={false}
          className="h-[8.75rem] w-[7.1rem] select-none rounded-xl object-cover sm:h-40 sm:w-[8.25rem]"
        />
      ) : null}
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
