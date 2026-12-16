"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslations } from "next-intl";

/** Export pipeline for slide decks is deferred until infinity export lands. */
export function ExportModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNeedAuth?: () => void;
}) {
  const t = useTranslations("infinity.header");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-3xl p-5">
        <DialogHeader>
          <DialogTitle className="text-[13px] font-semibold">Export</DialogTitle>
          <DialogDescription className="text-[13px] text-muted-foreground">
            {t("exportSoon")}
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
