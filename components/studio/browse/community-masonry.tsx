"use client";

import { useTranslations } from "next-intl";

import type { CommunityProjectListItem } from "@/actions/community";
import { CommunityLikeButton } from "@/components/studio/browse/community-like-button";
import { SlideStackPreview, wideCardClass } from "@/components/studio/browse/slide-stack-preview";
import { useCardMeta } from "@/components/studio/lib/card-meta";
import { StudioProjectOwner } from "@/components/studio/browse/studio-project-owner";
import { cn } from "@/lib/utils";

export function CommunityMasonry({
  items,
  onOpen,
}: {
  items: CommunityProjectListItem[];
  onOpen: (id: string) => void;
}) {
  const tc = useTranslations("common");
  const metaLine = useCardMeta();

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
      {items.map((item) => {
        const size = metaLine.size(item.aspectRatio);
        const when = metaLine.when(item.communityUpdatedAt ?? item.publishedAt);
        return (
          <article
            key={item.id}
            className={cn(
              "group relative flex cursor-pointer flex-col gap-2.5 select-none",
              wideCardClass(item.aspectRatio),
            )}
          >
            <button
              type="button"
              onClick={() => onOpen(item.id)}
              className="relative w-full text-left"
            >
              <SlideStackPreview
                urls={item.thumbnail ? [item.thumbnail] : []}
                slideCount={item.slideCount}
                aspectRatio={item.aspectRatio}
                empty={
                  <span className="line-clamp-4 text-[13px] font-medium leading-snug text-muted-foreground">
                    {item.title || tc("untitled")}
                  </span>
                }
              />
            </button>

            <div className="flex flex-col gap-1.5 px-0.5">
              <button
                type="button"
                onClick={() => onOpen(item.id)}
                className="w-full text-left"
              >
                <p className="truncate text-[13px] font-medium leading-5 text-foreground">
                  {item.title || tc("untitled")}
                </p>
              </button>
              <div className="flex h-5 items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpen(item.id)}
                  className="flex h-5 min-w-0 items-center text-left"
                >
                  <StudioProjectOwner
                    name={item.authorName}
                    image={item.authorImage}
                    className="h-5 min-w-0 gap-2"
                  />
                </button>
                <CommunityLikeButton
                  projectId={item.id}
                  liked={item.liked}
                  count={item.likeCount}
                  dense
                />
              </div>
              <p className="truncate text-[13px] leading-5 text-muted-foreground">
                {size} · {when}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
