"use client";

import {
  ChatMessageBody,
  formatChatDate,
} from "@/components/infinity/chat-message-body";
import { ChatMessageToolbar } from "@/components/infinity/chat-message-toolbar";
import { CornerDownRightIcon as CornerDownRight } from "@/components/icons/corner-down-right";
import { EyeIcon as Eye } from "@/components/icons/eye";
import { formatPlacesOnCanvas, parseAgentFormat } from "@/lib/ai/formats";
import { MediaKind } from "@/lib/studio/chat-types";
import type { LocalChatMessage } from "@/lib/studio/chat-message";

export function GenerationResultCard({
  item,
  locale,
  showDate = true,
  styleLabel,
  followUps,
  working,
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
  const isText =
    format === "text" ||
    (!formatPlacesOnCanvas(format) && item.frameCount === 0);
  const isVideo = item.mediaKind === MediaKind.Video || format === "video";
  const isImage = item.mediaKind === MediaKind.Image || format === "image";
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

  if (isText) {
    return (
      <article className="space-y-3">
        {date ? (
          <p className="text-[12px] leading-none text-muted-foreground">{date}</p>
        ) : null}
        <ChatMessageBody content={item.content} />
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
        </div>
        <ChatMessageToolbar
          showEdit={false}
          showRefresh={false}
          onCopy={() => {
            if (item.content.trim()) {
              void navigator.clipboard.writeText(item.content.trim());
            }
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
