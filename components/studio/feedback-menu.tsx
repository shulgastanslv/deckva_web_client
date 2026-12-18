"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { submitFeedback } from "@/actions/feedback";
import { PaperclipIcon as Paperclip } from "@/components/icons/paperclip";
import { ThumbsDownIcon as ThumbsDown } from "@/components/icons/thumbs-down";
import { ThumbsUpIcon as ThumbsUp } from "@/components/icons/thumbs-up";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import {
  ResponsiveModal,
  ResponsiveModalDescription,
  ResponsiveModalFooter,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";
import { Textarea } from "@/components/ui/textarea";
import type { FeedbackSentiment } from "@/lib/feedback/submit-schema";
import { cn } from "@/lib/utils";

const ACCEPT = "image/png,image/jpeg,image/jpg,image/webp,image/gif,application/pdf";
const MAX_FILES = 4;
const MAX_BYTES = 1_800_000;

type Attachment = {
  id: string;
  name: string;
  dataUrl: string;
};

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("read failed"));
    };
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.readAsDataURL(file);
  });
}

export function FeedbackMenu({
  open,
  onOpenChange,
  trigger,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: ReactNode;
}) {
  const t = useTranslations("dialogs.feedback");
  const tc = useTranslations("common");
  const inputRef = useRef<HTMLInputElement>(null);
  const [sentiment, setSentiment] = useState<FeedbackSentiment | null>(null);
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSentiment(null);
    setMessage("");
    setAttachments([]);
    setBusy(false);
    setSent(false);
  }, [open]);

  const canSubmit =
    (sentiment !== null ||
      message.trim().length > 0 ||
      attachments.length > 0) &&
    !busy;

  const addFiles = async (files: FileList | File[]) => {
    const batch = Array.from(files).filter(
      (file) =>
        (file.type.startsWith("image/") || file.type === "application/pdf") &&
        file.size <= MAX_BYTES,
    );
    if (batch.length === 0) {
      toast.error(t("attachFailed"));
      return;
    }
    const room = MAX_FILES - attachments.length;
    if (room <= 0) {
      toast.message(t("attachLimit"));
      return;
    }
    const next: Attachment[] = [];
    for (const file of batch.slice(0, room)) {
      try {
        const dataUrl = await fileToDataUrl(file);
        next.push({
          id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          dataUrl,
        });
      } catch {
        toast.error(t("attachFailed"));
      }
    }
    if (next.length > 0) {
      setAttachments((prev) => [...prev, ...next].slice(0, MAX_FILES));
    }
  };

  const onSubmit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    try {
      const result = await submitFeedback({
        sentiment,
        reason: null,
        message: message.trim(),
        attachments: attachments.map((file) => file.dataUrl),
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      setSent(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      trigger={trigger}
      contentClassName="md:max-w-md"
      showCloseButton
    >
        {sent ? (
          <>
            <ResponsiveModalHeader>
              <ResponsiveModalTitle>{t("thanksTitle")}</ResponsiveModalTitle>
              <ResponsiveModalDescription>
                {t("thanksBody")}
              </ResponsiveModalDescription>
            </ResponsiveModalHeader>
            <ResponsiveModalFooter>
              <Button type="button" onClick={() => onOpenChange(false)}>
                {t("close")}
              </Button>
            </ResponsiveModalFooter>
          </>
        ) : (
          <>
            <ResponsiveModalHeader>
              <ResponsiveModalTitle>{t("title")}</ResponsiveModalTitle>
              <ResponsiveModalDescription>
                {t("subtitle")}
              </ResponsiveModalDescription>
            </ResponsiveModalHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-[12px] text-muted-foreground">
                  {t("sentimentHint")}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    aria-pressed={sentiment === "like"}
                    aria-label={t("like")}
                    onClick={() =>
                      setSentiment((prev) => (prev === "like" ? null : "like"))
                    }
                    className={cn(
                      "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md text-[13px] font-normal transition-colors",
                      sentiment === "like"
                        ? "bg-muted/70 text-foreground"
                        : "bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                    )}
                  >
                    <ThumbsUp className="size-5 stroke-[1.5]" />
                    {t("like")}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    aria-pressed={sentiment === "dislike"}
                    aria-label={t("dislike")}
                    onClick={() =>
                      setSentiment((prev) =>
                        prev === "dislike" ? null : "dislike",
                      )
                    }
                    className={cn(
                      "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md text-[13px] font-normal transition-colors",
                      sentiment === "dislike"
                        ? "bg-muted/70 text-foreground"
                        : "bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                    )}
                  >
                    <ThumbsDown className="size-5 stroke-[1.5]" />
                    {t("dislike")}
                  </button>
                </div>
              </div>

              <Textarea
                value={message}
                disabled={busy}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t("placeholder")}
                rows={4}
                className="min-h-24 resize-none rounded-md border-none bg-muted/40 shadow-none focus-visible:border-transparent focus-visible:ring-0"
              />

              <div className="space-y-2">
                {attachments.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {attachments.map((file) => (
                      <li
                        key={file.id}
                        className="group relative overflow-hidden rounded-md bg-muted/40"
                      >
                        {file.dataUrl.startsWith("data:image/") ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={file.dataUrl}
                            alt={file.name}
                            className="size-16 object-cover"
                          />
                        ) : (
                          <div className="flex size-16 items-center justify-center px-1 text-center text-[10px] text-muted-foreground">
                            PDF
                          </div>
                        )}
                        <button
                          type="button"
                          aria-label={t("removeImage")}
                          disabled={busy}
                          onClick={() =>
                            setAttachments((prev) =>
                              prev.filter((row) => row.id !== file.id),
                            )
                          }
                          className="absolute right-1 top-1 inline-flex size-6 items-center justify-center rounded-md bg-background/90 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
                        >
                          <X className="size-3.5 stroke-[1.5]" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busy || attachments.length >= MAX_FILES}
                    className="gap-1.5"
                    onClick={() => inputRef.current?.click()}
                  >
                    <Paperclip className="size-5 stroke-[1.5]" />
                    {t("addImages")}
                  </Button>
                  <input
                    ref={inputRef}
                    type="file"
                    accept={ACCEPT}
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) void addFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </div>
              </div>
            </div>

            <ResponsiveModalFooter>
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => onOpenChange(false)}
                className="font-normal text-muted-foreground hover:text-foreground"
              >
                {tc("cancel")}
              </Button>
              <Button
                type="button"
                disabled={!canSubmit}
                onClick={() => void onSubmit()}
              >
                {busy ? t("sending") : t("send")}
              </Button>
            </ResponsiveModalFooter>
          </>
        )}
    </ResponsiveModal>
  );
}
