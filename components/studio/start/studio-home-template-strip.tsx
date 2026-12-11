"use client";

import type { ReactNode } from "react";

import type { CommunityProjectListItem } from "@/actions/community";
import { SlideStackPreview } from "@/components/studio/browse/slide-stack-preview";
import { studioBoardClass } from "@/components/studio/browse/studio-board-layout";
import { cn } from "@/lib/utils";

export function StudioHomeTemplateThumb({
  item,
  onOpen,
}: {
  item: CommunityProjectListItem;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex w-full min-w-0 cursor-pointer flex-col gap-2.5 text-left transition-opacity duration-200 hover:opacity-90"
    >
      <span className="w-full transition-transform duration-200 group-hover:scale-[0.985] group-active:scale-[0.97]">
        <SlideStackPreview
          urls={item.thumbnail ? [item.thumbnail] : []}
          slideCount={item.slideCount}
          aspectRatio={item.aspectRatio || "4:5"}
          empty={
            <span className="line-clamp-4 text-[13px] font-medium leading-snug text-muted-foreground">
              {item.title}
            </span>
          }
        />
      </span>
      <span className="truncate px-0.5 text-[13px] font-medium leading-5 tracking-tight text-foreground transition-colors duration-200 group-hover:text-foreground/70">
        {item.title}
      </span>
    </button>
  );
}

export function StudioHomeTemplateGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(studioBoardClass(), className)}>
      {children}
    </div>
  );
}
