"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { ChatMessageToolbar } from "@/components/infinity/chat-message-toolbar";
import { usePublishBusy, usePublishChat } from "@/hooks/use-publish-chat";
import { answerPublishChat } from "@/lib/studio/publish-chat-flow";
import { cn } from "@/lib/utils";

export function PublishCarouselChat({
  styles,
  localizeStyle,
  copyLabel,
  toolbarLabels,
}: {
  styles: { name: string }[];
  localizeStyle: (name: string) => string;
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
  const busy = usePublishBusy();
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
        : chat.step === "details"
          ? t("publishAskDetails")
          : t("publishAskStyle");

  const pick = (style: string) => {
    if (busy) return;
    void answerPublishChat("", style).then((result) => {
      if (typeof result === "object" && result.published) {
        toast.success(
          t(result.updated ? "publishUpdated" : "publishDone", {
            title: result.title,
          }),
        );
      }
    });
  };

  return (
    <li data-chat-focus="true" tabIndex={-1} className="outline-none">
      <div className="rounded-md bg-muted/30 px-3.5 py-3">
        <p className="text-[15px] font-normal leading-snug text-foreground">
          {question}
        </p>
        {chat.step === "style" ? (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <StyleCard
              label={t("styleAuto")}
              hint={t("styleAutoHint")}
              disabled={busy}
              onPick={() => pick("auto")}
            />
            {styles.map((style) => (
              <StyleCard
                key={style.name}
                label={localizeStyle(style.name)}
                selected={chat.style === style.name}
                disabled={busy}
                onPick={() => pick(style.name)}
              />
            ))}
          </div>
        ) : null}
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

function StyleCard({
  label,
  hint,
  selected = false,
  disabled = false,
  onPick,
}: {
  label: string;
  hint?: string;
  selected?: boolean;
  disabled?: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onPick}
      className={cn(
        "rounded-md bg-muted/60 px-3 py-2.5 text-left transition-colors",
        "text-foreground hover:bg-muted",
        "focus-visible:bg-muted focus-visible:outline-none",
        "disabled:pointer-events-none disabled:opacity-50",
        selected && "bg-muted",
      )}
    >
      <span className="block text-[13px] font-normal">{label}</span>
      {hint ? (
        <span className="mt-0.5 block text-[12px] font-normal text-muted-foreground">
          {hint}
        </span>
      ) : null}
    </button>
  );
}
