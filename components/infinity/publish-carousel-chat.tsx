"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { usePublishChat } from "@/hooks/use-publish-chat";
import { answerPublishChat } from "@/lib/studio/publish-chat-flow";
import { cn } from "@/lib/utils";

export function PublishCarouselChat({
  styles,
  localizeStyle,
}: {
  styles: { name: string }[];
  localizeStyle: (name: string) => string;
}) {
  const t = useTranslations("infinity.generate");
  const chat = usePublishChat();
  if (!chat) return null;

  const question =
    chat.step === "title"
      ? t(chat.draft.existingId ? "publishAskTitleUpdate" : "publishAskTitle", {
          title: chat.title || chat.draft.defaultTitle,
        })
      : chat.step === "description"
        ? t("publishAskDescription")
        : chat.step === "details"
          ? t("publishAskDetails")
          : t("publishAskStyle");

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
              onPick={() => {
                void answerPublishChat("", "auto").then((result) => {
                  if (typeof result === "object" && result.published) {
                    toast.success(
                      t(result.updated ? "publishUpdated" : "publishDone", {
                        title: result.title,
                      }),
                    );
                  }
                });
              }}
            />
            {styles.map((style) => (
              <StyleCard
                key={style.name}
                label={localizeStyle(style.name)}
                selected={chat.style === style.name}
                onPick={() => {
                  void answerPublishChat("", style.name).then((result) => {
                    if (typeof result === "object" && result.published) {
                      toast.success(
                        t(result.updated ? "publishUpdated" : "publishDone", {
                          title: result.title,
                        }),
                      );
                    }
                  });
                }}
              />
            ))}
          </div>
        ) : null}
      </div>
    </li>
  );
}

function StyleCard({
  label,
  hint,
  selected = false,
  onPick,
}: {
  label: string;
  hint?: string;
  selected?: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPick}
      className={cn(
        "rounded-md border px-3 py-2.5 text-left transition-colors",
        "bg-muted/40 text-foreground hover:bg-muted/60",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        selected
          ? "border-foreground bg-muted/60"
          : "border-border/60",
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
