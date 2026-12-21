"use client";

import { ChatMessageToolbar } from "@/components/infinity/chat-message-toolbar";
import { ChatSlideCarousel } from "@/components/infinity/chat-slide-carousel";
import { formatChatDate } from "@/components/infinity/chat-message-body";
import { CornerDownRightIcon as CornerDownRight } from "@/components/icons/corner-down-right";
import { EyeIcon as Eye } from "@/components/icons/eye";
import { MediaKind } from "@/lib/studio/chat-types";
import type { LocalChatMessage } from "@/lib/studio/chat-message";

export function GenerationResultCard({
  item,
  locale,
  showDate = true,
  styleLabel,
  followUps,
  working,
  onOpenGallery,
  onFollowUp,
  onOpenCanvas,
  labels,
}: {
  item: LocalChatMessage;
  locale: string;
  showDate?: boolean;
  styleLabel: string;
  followUps: string[];
  working: boolean;
  onOpenGallery: (urls: string[], index: number, title: string) => void;
  onFollowUp: (text: string) => void;
  onOpenCanvas?: (item: LocalChatMessage) => void;
  labels: {
    introCarousel: string;
    introImage: string;
    introVideo: string;
    bodyCarousel: string;
    bodyImage: string;
    bodyVideo: string;
    foundImages: string;
    finishedCarousel: string;
    openCanvas: string;
    edit: string;
    regenerate: string;
    copy: string;
    thumbsUp: string;
    thumbsDown: string;
  };
}) {
  const urls = item.previewUrls ?? [];
  const sourceUrls = item.sourceUrls ?? [];
  const isVideo = item.mediaKind === MediaKind.Video;
  const isImage = item.mediaKind === MediaKind.Image;
  const showFoundImages =
    !isVideo &&
    !isImage &&
    sourceUrls.length > 0 &&
    (sourceUrls.length !== urls.length ||
      sourceUrls.some((url, index) => url !== urls[index]));
  const intro = isVideo
    ? labels.introVideo
    : isImage
      ? labels.introImage
      : labels.introCarousel;
  const body = isVideo
    ? labels.bodyVideo
    : isImage
      ? labels.bodyImage
      : labels.bodyCarousel;
  const date = showDate ? formatChatDate(item.createdAt, locale) : "";

  return (
    <article className="space-y-3">
      {date ? (
        <p className="text-[12px] leading-none text-muted-foreground">{date}</p>
      ) : null}
      <p className="text-[16px] leading-[1.55] text-foreground">{intro}</p>
      <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
        <Eye className="size-4 stroke-[1.5]" />
        <span>{styleLabel}</span>
      </div>
      <h3 className="text-[16px] font-semibold leading-snug text-foreground">
        {item.content}
      </h3>
      {showFoundImages ? (
        <div className="space-y-2">
          <p className="text-[13px] text-muted-foreground">{labels.foundImages}</p>
          <ChatSlideCarousel
            urls={sourceUrls}
            onOpen={(imageIndex) =>
              onOpenGallery(sourceUrls, imageIndex, labels.foundImages)
            }
          />
        </div>
      ) : null}
      {urls.length > 0 ? (
        isVideo || isImage ? (
          <div className="flex flex-col gap-2">
            {urls.map((url, imageIndex) => (
              <button
                key={`${url}-${imageIndex}`}
                type="button"
                className="overflow-hidden rounded-2xl bg-muted/30 outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring/20"
                onClick={() => onOpenGallery(urls, imageIndex, item.content)}
              >
                {isVideo ? (
                  <video
                    src={
                      /^https?:\/\//i.test(url) || url.startsWith("/media/")
                        ? `/api/studio/media/video?src=${encodeURIComponent(url)}`
                        : url
                    }
                    muted
                    playsInline
                    preload="metadata"
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={url}
                    alt=""
                    className="aspect-[4/5] w-full object-cover"
                  />
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {showFoundImages ? (
              <p className="text-[13px] text-muted-foreground">
                {labels.finishedCarousel}
              </p>
            ) : null}
            <ChatSlideCarousel
              urls={urls}
              onOpen={(imageIndex) =>
                onOpenGallery(urls, imageIndex, item.content)
              }
            />
          </div>
        )
      ) : null}
      <p className="text-[15px] leading-[1.55] text-foreground">{body}</p>
      <div className="flex flex-col items-start gap-1.5 pt-0.5">
        {followUps.map((label) => (
          <button
            key={label}
            type="button"
            disabled={working}
            className="inline-flex max-w-full items-center gap-2 rounded-md bg-muted/50 px-3 py-1.5 text-left text-[13px] font-normal text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50 dark:bg-muted/35"
            onClick={() => onFollowUp(label)}
          >
            <CornerDownRight className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
            <span className="truncate">{label}</span>
          </button>
        ))}
        {onOpenCanvas ? (
          <button
            type="button"
            disabled={working}
            className="inline-flex max-w-full items-center gap-2 rounded-md bg-muted/50 px-3 py-1.5 text-left text-[13px] font-normal text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50 dark:bg-muted/35"
            onClick={() => onOpenCanvas(item)}
          >
            <CornerDownRight className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
            <span className="truncate">{labels.openCanvas}</span>
          </button>
        ) : null}
      </div>
      <ChatMessageToolbar
        showEdit={false}
        showRefresh={false}
        onCopy={() => {
          const text = [item.topic, item.content].filter(Boolean).join("\n");
          if (text.trim()) void navigator.clipboard.writeText(text.trim());
        }}
        labels={{
          edit: labels.edit,
          regenerate: labels.regenerate,
          copy: labels.copy,
          thumbsUp: labels.thumbsUp,
          thumbsDown: labels.thumbsDown,
        }}
      />
    </article>
  );
}
