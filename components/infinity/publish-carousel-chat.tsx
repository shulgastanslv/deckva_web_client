"use client";

import { useTranslations } from "next-intl";

import { ChatMessageToolbar } from "@/components/infinity/chat-message-toolbar";
import { usePublishChat } from "@/hooks/use-publish-chat";

export function PublishCarouselChat({
  copyLabel,
  toolbarLabels,
}: {
  copyLabel: string;
  toolbarLabels: {
    edit: string;
    regenerate: string;
    copy: string;
    thumbsUp: string;
    thumbsDown: string;
  };
}) {
  const t = useTranslations("infinity.generate");
  const chat = usePublishChat();
  if (!chat) return null;

  const updating = Boolean(chat.draft.existingId);
  const titleKey =
    chat.draft.layout === "carousel"
      ? updating
        ? "publishAskTitleUpdate"
        : "publishAskTitle"
      : chat.draft.kind === "frame"
        ? updating
          ? "publishAskSlideUpdate"
          : "publishAskSlide"
        : chat.draft.kind === "video" || chat.draft.layout === "video"
          ? updating
            ? "publishAskVideoUpdate"
            : "publishAskVideo"
          : chat.draft.layout === "single"
            ? updating
              ? "publishAskImageUpdate"
              : "publishAskImage"
            : updating
              ? "publishAskTitleUpdate"
              : "publishAskTitle";
  const question =
    chat.step === "title"
      ? t(titleKey, {
          title: chat.title || chat.draft.defaultTitle,
        })
      : chat.step === "description"
        ? t("publishAskDescription")
        : t("publishAskDetails");

  return (
    <li data-chat-focus="true" tabIndex={-1} className="outline-none">
      <div className="rounded-md bg-muted/30 px-3.5 py-3">
        <p className="text-[15px] font-normal leading-snug text-foreground">
          {question}
        </p>
      </div>
      <ChatMessageToolbar
        showEdit={false}
        showRefresh={false}
        onCopy={() => {
          const text = question.trim();
          if (text) void navigator.clipboard.writeText(text);
        }}
        labels={{ ...toolbarLabels, copy: copyLabel }}
      />
    </li>
  );
}
