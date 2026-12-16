"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DownloadIcon as Download } from "@/components/icons/download";
import { GlobeIcon as Globe } from "@/components/icons/globe";
import { LinkIcon as Link } from "@/components/icons/link";
import { menuIconClass } from "@/components/studio/ui/sidebar-ui";

const actionBtn =
  "h-auto w-full justify-start gap-2.5 rounded-md px-3 py-2.5 text-[13px] font-normal";

export function ExportModal({
  open,
  onOpenChange,
  onExportPng,
  onShareLink,
  onPublishCommunity,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNeedAuth?: () => void;
  onExportPng?: () => void;
  onShareLink?: () => void;
  onPublishCommunity?: () => void;
}) {
  const t = useTranslations("infinity.header");
  const tc = useTranslations("common");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-md border-border/50 p-5 shadow-none">
        <DialogHeader>
          <DialogTitle className="text-[15px] font-semibold tracking-tight">
            {tc("export")}
          </DialogTitle>
          <DialogDescription className="text-[13px] text-muted-foreground">
            {t("exportHint")}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 flex flex-col gap-1">
          <Button
            type="button"
            variant="ghost"
            className={actionBtn}
            onClick={() => {
              onExportPng?.();
              onOpenChange(false);
            }}
          >
            <Download className={menuIconClass} />
            {t("exportPng")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className={actionBtn}
            onClick={() => {
              onShareLink?.();
              onOpenChange(false);
            }}
          >
            <Link className={menuIconClass} />
            {t("shareLink")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className={actionBtn}
            onClick={() => {
              onPublishCommunity?.();
              onOpenChange(false);
            }}
          >
            <Globe className={menuIconClass} />
            {t("publishCommunity")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
