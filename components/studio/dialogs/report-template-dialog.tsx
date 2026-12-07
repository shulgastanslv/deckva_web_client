"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { submitCommunityReport } from "@/actions/reports";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const REASONS = ["spam", "copyright", "harassment", "other"] as const;

export function ReportTemplateDialog({
  projectId,
  open,
  onOpenChange,
}: {
  projectId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("studio.communityPreview");
  const [reason, setReason] = useState<(typeof REASONS)[number]>("spam");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    setReason("spam");
    setDetails("");
    setBusy(false);
    setError(null);
    setSent(false);
  }, [open]);

  const send = async () => {
    if (!projectId || busy) return;
    setBusy(true);
    setError(null);
    const res = await submitCommunityReport({ projectId, reason, details });
    setBusy(false);
    if (!res.success) {
      setError("error" in res ? res.error : "");
      return;
    }
    setSent(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{t("reportTitle")}</DialogTitle>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            {t("reportHint")}
          </p>
        </DialogHeader>
        {sent ? (
          <p className="py-4 text-[13px] text-foreground">{t("reportThanks")}</p>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              {REASONS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setReason(id)}
                  className={cn(
                    "rounded-md px-3 py-2 text-left text-[13px] font-normal",
                    reason === id
                      ? "bg-muted/60 text-foreground"
                      : "text-foreground hover:bg-muted/40",
                  )}
                >
                  {t(`reasons.${id}`)}
                </button>
              ))}
            </div>
            <textarea
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              rows={3}
              placeholder={t("reportDetails")}
              className="w-full resize-y rounded-md bg-muted/40 px-3.5 py-3 text-[13px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/20"
            />
            {error ? <p className="text-[13px] text-destructive">{error}</p> : null}
            <Button type="button" disabled={busy} onClick={() => void send()}>
              {t("reportSend")}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
