"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { canvasNameSchema, type CanvasNameValues } from "@/schemas/forms";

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
  const form = useForm<CanvasNameValues>({
    resolver: zodResolver(canvasNameSchema),
    defaultValues: { title: "" },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({ title: t("untitledCarousel") });
  }, [open, t, form]);

  const submit = form.handleSubmit((values) => {
    const next = values.title.trim() || t("untitledCarousel");
    void onConfirm(next);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("blankDialogTitle")}</DialogTitle>
          <DialogDescription>{t("blankDialogSubtitle")}</DialogDescription>
        </DialogHeader>
        <form className="contents" onSubmit={submit}>
          <Input
            disabled={busy}
            autoFocus
            aria-label={t("canvasName")}
            placeholder={t("untitledCarousel")}
            {...form.register("title")}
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
            <Button type="submit" disabled={busy}>
              {busy ? tHome("creatingBlank") : tHome("addBlank")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
