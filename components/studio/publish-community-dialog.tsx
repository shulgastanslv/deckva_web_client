"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslations } from "next-intl";

/** Community publish against slide thumbs is deferred for infinity MVP. */
export function PublishCommunityDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAuthRequired?: () => void;
}) {
  const t = useTranslations("infinity.header");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-3xl p-5">
        <DialogHeader>
          <DialogTitle className="text-[13px] font-semibold">
            Community
          </DialogTitle>
          <DialogDescription className="text-[13px] text-muted-foreground">
            {t("exportSoon")}
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
