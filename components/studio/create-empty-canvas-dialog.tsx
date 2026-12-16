"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createEmptyCanvas } from "@/actions/canvas";
import { AuthModal } from "@/components/auth/auth-modal";
import {
  sidebarSegmented,
  sidebarSegmentedItem,
  sidebarSegmentedItemActive,
  sidebarSegmentedItemIdle,
} from "@/components/studio/ui/sidebar-ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function CreateEmptyCanvasDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { status } = useSession();
  const t = useTranslations("studio.create");
  const [title, setTitle] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [busy, setBusy] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const reset = () => {
    setTitle("");
    setIsPublic(false);
    setBusy(false);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const submit = async () => {
    if (status !== "authenticated") {
      setAuthOpen(true);
      return;
    }
    if (busy) return;

    const name = title.trim() || t("untitledCarousel");
    setBusy(true);
    try {
      const result = await createEmptyCanvas({ title: name, isPublic });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      handleOpenChange(false);
      router.push(`/studio/editor?canvas=${encodeURIComponent(result.id)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md" showCloseButton>
          <DialogHeader>
            <DialogTitle>{t("blankDialogTitle")}</DialogTitle>
            <DialogDescription>{t("blankDialogSubtitle")}</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 px-1 py-1">
            <div className="flex flex-col gap-2">
              <Label htmlFor="canvas-title">{t("canvasName")}</Label>
              <Input
                id="canvas-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("untitledCarousel")}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void submit();
                  }
                }}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label>{t("privacy")}</Label>
              <div className={sidebarSegmented} role="group" aria-label={t("privacy")}>
                <button
                  type="button"
                  className={cn(
                    sidebarSegmentedItem,
                    !isPublic ? sidebarSegmentedItemActive : sidebarSegmentedItemIdle,
                  )}
                  onClick={() => setIsPublic(false)}
                >
                  {t("private")}
                </button>
                <button
                  type="button"
                  className={cn(
                    sidebarSegmentedItem,
                    isPublic ? sidebarSegmentedItemActive : sidebarSegmentedItemIdle,
                  )}
                  onClick={() => setIsPublic(true)}
                >
                  {t("public")}
                </button>
              </div>
              <p className="text-[12px] text-muted-foreground">
                {isPublic ? t("publicHint") : t("privateHint")}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={() => handleOpenChange(false)}
            >
              {t("cancel")}
            </Button>
            <Button type="button" disabled={busy} onClick={() => void submit()}>
              {busy ? t("creating") : t("createCanvas")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AuthModal isOpen={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
