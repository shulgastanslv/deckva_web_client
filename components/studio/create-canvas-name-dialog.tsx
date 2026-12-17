"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

/** Name a blank canvas before creating it. */
export function CreateCanvasNameDialog({
  open,
  onOpenChange,
  busy,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  busy?: boolean;
  onConfirm: (title: string) => void | Promise<void>;
}) {
  const t = useTranslations("studio.create");
  const tHome = useTranslations("studio.homeChrome");
  const tc = useTranslations("common");
  const [title, setTitle] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle(t("untitledCarousel"));
  }, [open, t]);

  const submit = () => {
    const next = title.trim() || t("untitledCarousel");
    void onConfirm(next);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("blankDialogTitle")}</DialogTitle>
          <DialogDescription>{t("blankDialogSubtitle")}</DialogDescription>
        </DialogHeader>
        <Input
          value={title}
          disabled={busy}
          autoFocus
          aria-label={t("canvasName")}
          placeholder={t("untitledCarousel")}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
        />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            {tc("cancel")}
          </Button>
          <Button type="button" disabled={busy} onClick={submit}>
            {busy ? tHome("creatingBlank") : tHome("addBlank")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
