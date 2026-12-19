"use client";

import { ChevronRightIcon as ChevronRight } from "@/components/icons/chevron-right";
import { MoreIcon as MoreHorizontal } from "@/components/icons/more";

import { cn } from "@/lib/utils";

import {
  ActionRow,
  Avatar,
  chromeIcon,
  formatCount,
  MediaCarousel,
  TranslateLink,
  useMediaIndex,
} from "@/components/landing/threads-bits";
import type {
  ThreadsPostData,
  ThreadsReplyData,
} from "@/components/landing/threads-types";

/** Single Threads post — drop into `<ThreadsUI>` or use alone. */
export function ThreadsPost({
  post: postData,
  mediaIndex,
  autoplay = true,
  showThreadLine = true,
  priorityMedia = false,
  className,
}: {
  post: ThreadsPostData;
  mediaIndex?: number;
  autoplay?: boolean;
  showThreadLine?: boolean;
  priorityMedia?: boolean;
  className?: string;
}) {
  const localIndex = useMediaIndex(
    postData.media?.length ?? 0,
    autoplay && mediaIndex === undefined,
    0,
  );
  const index = mediaIndex ?? localIndex;
  const likes = formatCount(postData.likes);
  const replies = formatCount(postData.replies);
  const reposts = formatCount(postData.reposts);

  return (
    <article className={cn("relative flex gap-2.5 px-4 pt-3", className)}>
      <div className="relative flex w-[28px] shrink-0 flex-col items-center">
        <Avatar src={postData.avatar} name={postData.author} size="md" />
        {showThreadLine ? (
          <div className="mt-1.5 w-px flex-1 bg-neutral-200" aria-hidden />
        ) : null}
      </div>

      <div className="min-w-0 flex-1 pb-3">
        <div className="flex min-w-0 items-center gap-0.5">
          <span className="truncate text-[13px] font-semibold tracking-tight text-neutral-950">
            {postData.author}
          </span>
          {postData.verified ? (
            <svg
              className="ml-0.5 size-3 shrink-0 text-[#0095f6]"
              viewBox="0 0 12 12"
              fill="currentColor"
              aria-label="Verified"
            >
              <path d="M6 0a6 6 0 1 1 0 12A6 6 0 0 1 6 0Zm2.4 4.05L5.2 7.35 3.6 5.8l-.85.85 2.45 2.4 4-4.15-.8-.85Z" />
            </svg>
          ) : null}
          {postData.topic ? (
            <>
              <ChevronRight
                className="size-3 shrink-0 text-neutral-400"
               
              />
              <span className="max-w-[45%] truncate text-[13px] font-semibold text-neutral-950">
                {postData.topic}
              </span>
            </>
          ) : null}
          {postData.time && !postData.topic ? (
            <span className="shrink-0 text-[12px] text-neutral-400">
              {postData.time}
            </span>
          ) : null}
          <div className="ml-auto flex shrink-0 items-center gap-1.5 pl-2">
            {postData.time && postData.topic ? (
              <span className="text-[12px] text-neutral-400">{postData.time}</span>
            ) : null}
            <MoreHorizontal className={cn(chromeIcon, "text-neutral-400")} />
          </div>
        </div>

        <p className="mt-0.5 whitespace-pre-wrap text-[13px] leading-[1.3] text-neutral-900">
          {postData.text}
          {postData.showTranslate ? <TranslateLink /> : null}
        </p>

        {postData.media && postData.media.length > 0 ? (
          <MediaCarousel
            media={postData.media}
            index={index}
            priority={priorityMedia}
          />
        ) : null}

        <ActionRow
          likes={likes}
          replies={replies}
          reposts={reposts}
          liked={postData.liked}
          trailing={postData.insights ? "insights" : "bookmark"}
        />
      </div>
    </article>
  );
}

export function ThreadsReply({
  reply: item,
  nested = false,
}: {
  reply: ThreadsReplyData;
  nested?: boolean;
}) {
  const hasKids = Boolean(item.children?.length);

  return (
    <div className={cn("relative flex gap-2.5 px-4 py-2", nested && "pl-12")}>
      <div className="relative flex w-[28px] shrink-0 flex-col items-center">
        <Avatar
          src={item.avatar}
          name={item.author}
          size="md"
          follow={item.showFollow}
        />
        {hasKids ? (
          <div className="mt-1.5 w-px flex-1 bg-neutral-200" aria-hidden />
        ) : null}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-1">
          <span className="truncate text-[13px] font-semibold text-neutral-950">
            {item.author}
          </span>
          {item.isAuthor ? (
            <span className="shrink-0 rounded-full bg-[#e8f4ff] px-1.5 py-px text-[9px] font-medium text-[#0095f6]">
              Author
            </span>
          ) : null}
          {item.time ? (
            <span className="shrink-0 text-[11px] text-neutral-400">
              {item.time}
            </span>
          ) : null}
          <MoreHorizontal className={cn(chromeIcon, "ml-auto text-neutral-400")} />
        </div>
        <p className="mt-0.5 whitespace-pre-wrap text-[13px] leading-[1.3] text-neutral-900">
          {item.text}
          {item.showTranslate ? <TranslateLink /> : null}
        </p>
        {(item.likes != null || item.replies != null || item.liked) && (
          <ActionRow
            likes={formatCount(item.likes)}
            replies={formatCount(item.replies)}
            liked={item.liked}
            trailing="none"
            compact
          />
        )}
      </div>
    </div>
  );
}
