"use client";

import type { ReactNode } from "react";

import { StarIcon as Star } from "@/components/icons/star";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Text/icon style card — no thumbnail shell (Explore / Skills browser). */
export function StudioStyleCard({
  title,
  description,
  kindIcon,
  favorite,
  selected,
  density = "page",
  onFavorite,
  onStar,
  onOpen,
}: {
  title: string;
  description: string | null;
  kindIcon: ReactNode;
  favorite?: boolean;
  selected?: boolean;
  density?: "page" | "panel";
  /** @deprecated Star only renders when onFavorite / onStar is set. */
  showStar?: boolean;
  onFavorite?: () => void;
  onStar?: () => void;
  onOpen: () => void;
}) {
  const compact = density === "panel";
  // Never fall back to onOpen — star must not select the skill.
  const starAction = onFavorite ?? onStar ?? null;
  const showStarButton = Boolean(starAction);

  return (
    <article
      className={cn(
        "group relative flex items-center gap-2 rounded-md transition-colors",
        compact ? "px-1.5 py-1" : "items-start gap-2.5 p-3",
        selected ? "bg-muted/60" : "hover:bg-muted/40",
      )}
    >
      <button
        type="button"
        onPointerDown={(e) => {
          // Keep focus outside menus/popovers without canceling the click.
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onOpen();
        }}
        className={cn(
          "flex min-w-0 flex-1 cursor-pointer text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/20 rounded-md",
          compact ? "items-center gap-2" : "items-start gap-2.5",
        )}
      >
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-md bg-muted/70",
            compact ? "size-7" : "size-9",
          )}
        >
          {kindIcon}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate font-normal text-foreground",
              compact ? "text-[13px]" : "text-[14px]",
            )}
          >
            {title}
          </span>
          {description ? (
            <span className="mt-0.5 line-clamp-2 block text-[12px] leading-snug text-muted-foreground">
              {description}
            </span>
          ) : null}
        </span>
      </button>
      {showStarButton ? (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className={cn(
            "shrink-0 rounded-md",
            compact ? "size-7" : "size-8",
            favorite
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
          )}
          aria-label="favorite"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            starAction?.();
          }}
        >
          <Star
            className={cn(
              "size-4 stroke-[1.5]",
              favorite
                ? "fill-amber-500 text-amber-500"
                : "text-muted-foreground",
            )}
          />
        </Button>
      ) : null}
    </article>
  );
}
