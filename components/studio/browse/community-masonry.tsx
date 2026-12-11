"use client";

import { useTranslations } from "next-intl";

import type { CommunityProjectListItem } from "@/actions/community";
import { CommunityLikeButton } from "@/components/studio/browse/community-like-button";
import { SlideStackPreview } from "@/components/studio/browse/slide-stack-preview";
import { StudioBoardGrid } from "@/components/studio/browse/studio-board-grid";
import { useCardMeta } from "@/components/studio/lib/card-meta";
import { StudioProjectOwner } from "@/components/studio/browse/studio-project-owner";
import { TopTemplateBadge } from "@/components/studio/ui/top-template-badge";
import { isTopTemplate } from "@/lib/community/top-template";

function CommunityCard({
  item,
  ratio,
  onOpen,
}: {
  item: CommunityProjectListItem;
  /** Used by StudioBoardGrid for wide spans. */
  ratio: unknown;
  onOpen: (id: string) => void;
}) {
  const tc = useTranslations("common");
  const tPreview = useTranslations("studio.communityPreview");
  const metaLine = useCardMeta();
  const size = metaLine.size(item.aspectRatio);
  const when = metaLine.when(item.communityUpdatedAt ?? item.publishedAt);
  const top = isTopTemplate(item.likeCount);

  return (
    <article className="group relative flex cursor-pointer flex-col gap-2.5 select-none transition-opacity duration-200 hover:opacity-90">
      <button
        type="button"
        onClick={() => onOpen(item.id)}
        className="relative w-full cursor-pointer text-left transition-transform duration-200 group-hover:scale-[0.985] group-active:scale-[0.97]"
      >
        <SlideStackPreview
          urls={item.thumbnail ? [item.thumbnail] : []}
          slideCount={item.slideCount}
          aspectRatio={ratio}
          empty={
            <span className="line-clamp-4 text-[13px] font-medium leading-snug text-muted-foreground">
              {item.title || tc("untitled")}
            </span>
          }
        />
        {top ? (
          <span className="pointer-events-none absolute top-2 left-2 z-10">
            <TopTemplateBadge label={tPreview("topTemplate")} />
          </span>
        ) : null}
      </button>

      <div className="flex flex-col gap-1.5 px-0.5">
        <button
          type="button"
          onClick={() => onOpen(item.id)}
          className="w-full cursor-pointer text-left"
        >
          <p className="truncate text-[15px] font-medium leading-5 tracking-tight text-foreground transition-colors duration-200 group-hover:text-foreground/70">
            {item.title || tc("untitled")}
          </p>
        </button>
        <div className="flex h-5 items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpen(item.id)}
            className="flex h-5 min-w-0 cursor-pointer items-center text-left"
          >
            <StudioProjectOwner
              name={item.authorName}
              image={item.authorImage}
              verified={item.authorIsAdmin}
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
}

export function CommunityMasonry({
  items,
  onOpen,
}: {
  items: CommunityProjectListItem[];
  onOpen: (id: string) => void;
}) {
  return (
    <StudioBoardGrid columns={7}>
      {items.map((item) => (
        <CommunityCard
          key={item.id}
          item={item}
          ratio={item.aspectRatio}
          onOpen={onOpen}
        />
      ))}
    </StudioBoardGrid>
  );
}
