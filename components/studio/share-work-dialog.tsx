"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { resolveShareTarget, type ShareTarget } from "@/actions/share-work";
import { CopyIcon } from "@/components/icons/copy";
import { ShareNodesIcon } from "@/components/icons/share-nodes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { sharedWorkPath } from "@/lib/keys";

export function ShareWorkDialog({
  target,
  onClose,
}: {
  target: ShareTarget;
  onClose: () => void;
}) {
  const t = useTranslations();
  const { data, isPending, isError } = useQuery({
    queryKey: ["share-work", target.source, target.id],
    queryFn: () => resolveShareTarget(target),
    gcTime: 0,
    retry: false,
  });
  const url = data ? new URL(sharedWorkPath(data.id), window.location.origin).href : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("studio.workViewer.shareCopied"));
    } catch {
      toast.error(t("errors.copyLink"));
    }
  };

  const share = async () => {
    try {
      await navigator.share({ title: data?.title, url });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      await copy();
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="p-6 sm:max-w-md">
        <DialogTitle className="pr-7">{t("common.share")}</DialogTitle>
        <DialogDescription>
          {isPending ? t("common.loading") : isError ? t("common.somethingWentWrong")
            : data ? t("share.publicHint") : t("share.publishFirst")}
        </DialogDescription>
        {data && (
          <>
            <Input
              readOnly
              aria-label={t("studio.canvasMenu.copyLink")}
              value={url}
              onFocus={(event) => event.currentTarget.select()}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="ghost" className="mr-auto">
                <a href={url} target="_blank" rel="noopener noreferrer">{t("common.open")}</a>
              </Button>
              {typeof navigator.share === "function" && (
                <Button variant="secondary" size="icon" aria-label={t("common.share")} onClick={share}>
                  <ShareNodesIcon className="size-5 stroke-[1.5]" />
                </Button>
              )}
              <Button onClick={copy}>
                <CopyIcon className="size-5 stroke-[1.5]" />
                {t("studio.canvasMenu.copyLink")}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
