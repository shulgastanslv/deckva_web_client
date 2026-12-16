"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { submitFeedback } from "@/actions/feedback";
import {
  FEEDBACK_REASON_IDS,
  type FeedbackReasonId,
} from "@/lib/feedback/submit-schema";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function FeedbackMenu({
  open,
  onOpenChange,
  trigger,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
}) {
  const t = useTranslations("dialogs.feedback");
  const [reason, setReason] = useState<FeedbackReasonId | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    setReason(null);
    setMessage("");
    setBusy(false);
    setSent(false);
  }, [open]);

  const canSubmit = (reason !== null || message.trim().length > 0) && !busy;

  const onSubmit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    try {
      const result = await submitFeedback({ reason, message });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setSent(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        align="end"
        side="bottom"
        sideOffset={8}
        className="w-[min(100vw-2rem,22rem)] p-4"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        {sent ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-[15px] font-normal text-foreground">
                {t("thanksTitle")}
              </p>
              <p className="text-[13px] font-normal text-muted-foreground">
                {t("thanksBody")}
              </p>
            </div>
            <div className="flex justify-end">
              <Button type="button" onClick={() => onOpenChange(false)}>
                {t("close")}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5 pr-2">
              <p className="text-[15px] font-normal text-foreground">
                {t("title")}
              </p>
              <p className="text-[13px] font-normal text-muted-foreground">
                {t("subtitle")}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {FEEDBACK_REASON_IDS.map((id) => {
                const active = reason === id;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={busy}
                    onClick={() => setReason(active ? null : id)}
                    className={cn(
                      "rounded-md px-3 py-2 text-left text-[13px] font-normal transition-colors",
                      active
                        ? "bg-muted/60 text-foreground"
                        : "bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                    )}
                  >
                    {t(`reasons.${id}`)}
                  </button>
                );
              })}
            </div>

            <Textarea
              value={message}
              disabled={busy}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t("placeholder")}
              rows={4}
              className="min-h-24 resize-none rounded-md border-none bg-muted/40 shadow-none focus-visible:border-transparent focus-visible:ring-0"
            />

            <div className="flex items-center justify-end gap-1.5">
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => onOpenChange(false)}
                className="font-normal text-muted-foreground hover:text-foreground"
              >
                {t("skip")}
              </Button>
              <Button
                type="button"
                disabled={!canSubmit}
                onClick={() => void onSubmit()}
              >
                {busy ? t("sending") : t("submit")}
              </Button>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
