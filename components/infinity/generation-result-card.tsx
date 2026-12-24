"use client";

import {
  ChatMessageBody,
  formatChatDate,
} from "@/components/infinity/chat-message-body";
import { ChatMessageToolbar } from "@/components/infinity/chat-message-toolbar";
import { ChatSlideCarousel } from "@/components/infinity/chat-slide-carousel";
import { CornerDownRightIcon as CornerDownRight } from "@/components/icons/corner-down-right";
import { EyeIcon as Eye } from "@/components/icons/eye";
import { formatAspectClass, parseAgentFormat } from "@/lib/ai/formats";
import { canvasVideoFetchUrl } from "@/lib/infinity/prepare-canvas-video";
import { MediaKind } from "@/lib/studio/chat-types";
import type { LocalChatMessage } from "@/lib/studio/chat-message";

function looksLikeVideoUrl(url: string): boolean {
  return (
    /^(data:video\/|blob:)/i.test(url) ||
    /\.(mp4|webm|mov)(\?|$)/i.test(url) ||
    url.includes("/media/file/") ||
    url.includes("/api/studio/media/video")
  );
}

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
    introPresentation: string;
    introAd: string;
    introReel: string;
    introText: string;
    bodyCarousel: string;
    bodyImage: string;
    bodyVideo: string;
    bodyPresentation: string;
    bodyAd: string;
    bodyReel: string;
    bodyText: string;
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
  const format = parseAgentFormat(item.format);
  const urls = item.previewUrls ?? [];
  const sourceUrls = item.sourceUrls ?? [];
  const isText =
    item.format === "text" ||
    item.format === "auto" ||
    (!item.format &&
      !item.mediaKind &&
      (item.frameCount ?? 0) === 0 &&
      urls.length === 0);
  const videoUrls = urls.filter(looksLikeVideoUrl);
  const imageUrls = urls.filter((url) => !looksLikeVideoUrl(url));
  const isVideo =
    item.mediaKind === MediaKind.Video ||
    format === "video" ||
    (format === "reel" && videoUrls.length > 0);
  const isImage = item.mediaKind === MediaKind.Image || format === "image";
  const showFoundImages =
    !isText &&
    !isVideo &&
    !isImage &&
    sourceUrls.length > 0 &&
    (sourceUrls.length !== imageUrls.length ||
      sourceUrls.some((url, index) => url !== imageUrls[index]));
  const intro = isText
    ? labels.introText
    : isVideo
      ? labels.introVideo
      : isImage
        ? labels.introImage
        : format === "presentation"
          ? labels.introPresentation
          : format === "ad"
            ? labels.introAd
            : format === "reel"
              ? labels.introReel
              : labels.introCarousel;
  const body = isText
    ? labels.bodyText
    : isVideo
      ? labels.bodyVideo
      : isImage
        ? labels.bodyImage
        : format === "presentation"
          ? labels.bodyPresentation
          : format === "ad"
            ? labels.bodyAd
            : format === "reel"
              ? labels.bodyReel
              : labels.bodyCarousel;
  const date = showDate ? formatChatDate(item.createdAt, locale) : "";
  const aspectClass = formatAspectClass(format === "auto" ? "carousel" : format);
  const followUpButtons = followUps.map((label) => (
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
  ));
  const openCanvasButton = onOpenCanvas ? (
    <button
      type="button"
      disabled={working}
      className="inline-flex max-w-full items-center gap-2 rounded-md bg-muted/50 px-3 py-1.5 text-left text-[13px] font-normal text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50 dark:bg-muted/35"
      onClick={() => onOpenCanvas(item)}
    >
      <CornerDownRight className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
      <span className="truncate">{labels.openCanvas}</span>
    </button>
  ) : null;
  const toolbar = (
    <ChatMessageToolbar
      showEdit={false}
      showRefresh={false}
      onCopy={() => {
        const text = isText
          ? item.content
          : [item.topic, item.content].filter(Boolean).join("\n");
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
  );

  const mediaBlock =
    videoUrls.length > 0 ? (
      <div className="flex flex-col gap-2">
        {videoUrls.map((url, imageIndex) => (
          <button
            key={`${url}-${imageIndex}`}
            type="button"
            className="overflow-hidden rounded-md bg-muted/30 outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring/20"
            onClick={() => onOpenGallery(videoUrls, imageIndex, item.content)}
          >
            <video
              src={canvasVideoFetchUrl(url)}
              muted
              playsInline
              preload="metadata"
              className={`${aspectClass} w-full object-cover`}
            />
          </button>
        ))}
      </div>
    ) : imageUrls.length > 0 ? (
      <div className="space-y-2">
        {showFoundImages ? (
          <p className="text-[13px] text-muted-foreground">
            {labels.finishedCarousel}
          </p>
        ) : null}
        <ChatSlideCarousel
          urls={imageUrls}
          aspectClass={aspectClass}
          onOpen={(imageIndex) =>
            onOpenGallery(imageUrls, imageIndex, item.content)
          }
        />
      </div>
    ) : null;

  if (isText) {
    return (
      <article className="space-y-3">
        {date ? (
          <p className="text-[12px] leading-none text-muted-foreground">{date}</p>
        ) : null}
        <ChatMessageBody content={item.content} />
        {mediaBlock}
        <div className="flex flex-col items-start gap-1.5 pt-0.5">
          {followUpButtons}
          {openCanvasButton}
        </div>
        {toolbar}
      </article>
    );
  }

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
            aspectClass={aspectClass}
            onOpen={(imageIndex) =>
              onOpenGallery(sourceUrls, imageIndex, labels.foundImages)
            }
          />
        </div>
      ) : null}
      {mediaBlock}
      <p className="text-[15px] leading-[1.55] text-foreground">{body}</p>
      <div className="flex flex-col items-start gap-1.5 pt-0.5">
        {followUpButtons}
        {openCanvasButton}
      </div>
      {toolbar}
    </article>
  );
}
