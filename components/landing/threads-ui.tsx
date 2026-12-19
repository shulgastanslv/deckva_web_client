"use client";

import { type ReactNode } from "react";

import { cn } from "@/lib/utils";

import {
  StatusBar,
  ThreadsFilterBar,
  ThreadsHeader,
  ThreadsReplyBar,
  ThreadsTabBar,
} from "@/components/landing/threads-chrome";
import { DEMO_THREADS_POSTS } from "@/components/landing/threads-demo";
import { ThreadsPost, ThreadsReply } from "@/components/landing/threads-post";
import type { ThreadsPostData } from "@/components/landing/threads-types";

export {
  frames,
  post,
  reply,
  heroThreadsPosts,
  THREADS_AVATAR,
  THREADS_CAROUSELS,
} from "@/components/landing/threads-content";

export type { ThreadsPostData, ThreadsReplyData } from "@/components/landing/threads-types";

export { DEMO_THREADS_POSTS };
export { ThreadsPost };

/**
 * Threads phone chrome — density matched to the landing hero reference.
 */
export function ThreadsUI({
  posts = DEMO_THREADS_POSTS,
  children,
  className,
  mediaIndex,
  autoplay = true,
  showReplyBar = true,
  showTabBar = true,
  compact = false,
  priorityMedia = false,
}: {
  posts?: ThreadsPostData[];
  children?: ReactNode;
  className?: string;
  mediaIndex?: number;
  autoplay?: boolean;
  showReplyBar?: boolean;
  showTabBar?: boolean;
  compact?: boolean;
  priorityMedia?: boolean;
}) {
  const main = posts[0];
  const replyTo = main?.author ?? "user";
  const comments = main?.comments ?? [];
  const feedTail = posts.slice(1);
  const replyBar = showReplyBar && !compact;
  const tabs = showTabBar;

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col overflow-hidden bg-white text-neutral-950 antialiased",
        className,
      )}
    >
      <StatusBar />
      <ThreadsHeader />

      <div
        className={cn(
          "min-h-0 flex-1 overscroll-contain",
          compact ? "overflow-hidden" : "overflow-y-auto",
        )}
      >
        {children ?? (
          <>
            {main ? (
              <ThreadsPost
                post={main}
                mediaIndex={mediaIndex}
                autoplay={autoplay}
                priorityMedia={priorityMedia}
                showThreadLine={
                  !compact && (comments.length > 0 || feedTail.length > 0)
                }
              />
            ) : null}

            {!compact && comments.length > 0 ? <ThreadsFilterBar /> : null}

            {!compact
              ? comments.map((item) => (
                  <div key={item.id ?? item.author}>
                    <ThreadsReply reply={item} />
                    {item.children?.map((child) => (
                      <ThreadsReply
                        key={child.id ?? `${item.author}-${child.author}`}
                        reply={child}
                        nested
                      />
                    ))}
                  </div>
                ))
              : null}

            {!compact
              ? feedTail.map((entry, i) => (
                  <ThreadsPost
                    key={entry.id ?? `${entry.author}-${i}`}
                    post={entry}
                    autoplay={false}
                    showThreadLine={i < feedTail.length - 1}
                  />
                ))
              : null}
          </>
        )}
      </div>

      {replyBar ? <ThreadsReplyBar author={replyTo} /> : null}
      {tabs ? <ThreadsTabBar /> : null}
    </div>
  );
}
