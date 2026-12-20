"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  carouselPublishSignature,
  writePublishedCarouselSignature,
} from "@/lib/studio/carousel-publish-sync";
import {
  clearPendingPublish,
  peekPublishChat,
  subscribePendingPublish,
} from "@/lib/studio/pending-publish";
import { publishDraftWork } from "@/lib/studio/publish-selection";
import { emitPublicFeed } from "@/store/events";
import { useInfinityStore } from "@/store/useInfinityStore";

export function PublishWorkDialog() {
  const t = useTranslations("infinity.generate");
  const managerReady = useInfinityStore((s) => s.canvasId);
  const [open, setOpen] = useState(() => {
    const pending = peekPublishChat();
    return Boolean(pending) && pending?.draft.layout !== "carousel";
  });
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = peekPublishChat();
  const updating = Boolean(pending?.draft.existingId);

  useEffect(() => {
    const sync = () => {
      const next = peekPublishChat();
      setOpen(Boolean(next) && next?.draft.layout !== "carousel");
      if (!next) return;
      setTitle(next.draft.defaultTitle);
      setDescription(next.draft.existingDescription ?? "");
    };
    sync();
    return subscribePendingPublish(sync);
  }, []);

  const close = () => {
    const draft = peekPublishChat()?.draft;
    const canvasId = draft?.canvasId;
    const doc = useInfinityStore.getState().document;
    if (draft?.existingId && canvasId && doc) {
      writePublishedCarouselSignature(
        canvasId,
        carouselPublishSignature(doc),
      );
    }
    clearPendingPublish();
    setOpen(false);
  };

  const publish = async () => {
    const draft = peekPublishChat()?.draft;
    if (!draft || busy) return;
    setBusy(true);
    try {
      const result = await publishDraftWork(draft, {
        title: title.trim() || draft.defaultTitle,
        description: description.trim(),
        details: draft.existingDetails ?? "",
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      if (draft.layout === "carousel") {
        useInfinityStore.getState().setPublic(true);
      }
      const canvasId = draft.canvasId;
      const doc = useInfinityStore.getState().document;
      if (canvasId && doc) {
        writePublishedCarouselSignature(
          canvasId,
          carouselPublishSignature(doc),
        );
      }
      emitPublicFeed();
      toast.success(
        t(updating ? "publishUpdated" : "publishDone", {
          title: title.trim() || draft.defaultTitle,
        }),
      );
      close();
    } finally {
      setBusy(false);
    }
  };

  if (!managerReady && !open) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) close();
      }}
    >
      <DialogContent className="p-5 sm:max-w-md">
        <DialogTitle>
          {updating ? t("publishDialogUpdateTitle") : t("publishDialogTitle")}
        </DialogTitle>
        <DialogDescription>
          {updating ? t("publishDialogUpdateBody") : t("publishDialogBody")}
        </DialogDescription>
        <label className="grid gap-1.5">
          <span className="text-[12px] text-muted-foreground">
            {t("publishDialogName")}
          </span>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={160}
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-[12px] text-muted-foreground">
            {t("publishDialogDescription")}
          </span>
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={2000}
            className="min-h-20 rounded-md border-0 bg-muted/40 shadow-none"
          />
        </label>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={close} disabled={busy}>
            {t("publishDialogCancel")}
          </Button>
          <Button type="button" onClick={() => void publish()} disabled={busy}>
            {updating ? t("publishDialogUpdate") : t("publishDialogPublish")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
