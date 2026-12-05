"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { CheckIcon as Check } from "@/components/icons/check";
import { CopyIcon as Copy } from "@/components/icons/copy";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { LinkIcon as Link2 } from "@/components/icons/link";
import { useTranslations } from "next-intl";
import { setProjectPublic } from "@/actions/projects";
import { trackEvent } from "@/lib/analytics";
import { signalProjectVisibilityChanged } from "@/lib/studio/queries";
import { useCanvasStore } from "@/store/useCanvasStore";
import { messages } from "@/lib/messages";
import { reportError } from "@/lib/report-error";
import { useProject } from "@/hooks/use-project";
import { useSession } from "next-auth/react";

interface ShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called when auth is required before sharing */
  onNeedAuth?: () => void;
}

export function ShareModal({
  open,
  onOpenChange,
  onNeedAuth,
}: ShareModalProps) {
  const t = useTranslations("dialogs.share");
  const { status } = useSession();
  const { currentProjectId, persist } = useProject();
  const [copied, setCopied] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(currentProjectId);

  const shareUrl =
    typeof window !== "undefined" && projectId
      ? `${window.location.origin}/view/${projectId}`
      : "";

  useEffect(() => {
    if (!open) return;
    setError(null);
    setCopied(false);
    setProjectId(currentProjectId);

    if (status !== "authenticated") return;
    if (!currentProjectId) return;

    // Ensure link works for recipients: turn public on when opening share.
    setBusy(true);
    void setProjectPublic(currentProjectId, true)
      .then((res) => {
        if (res.success) {
          setIsPublic(true);
          useCanvasStore.getState().setProjectIsPublic(true);
          signalProjectVisibilityChanged();
        } else reportError(res, messages.errors.publicAccess);
      })
      .finally(() => setBusy(false));
  }, [open, currentProjectId, status]);

  const ensureSavedAndPublic = async () => {
    if (status !== "authenticated") {
      onNeedAuth?.();
      return null;
    }

    setBusy(true);
    setError(null);
    try {
      let id = currentProjectId;
      if (!id) {
        const res = await persist();
        if (!res.success || !("projectId" in res) || !res.projectId) {
          setError(messages.errors.saveFirst);
          return null;
        }
        id = res.projectId;
        setProjectId(id);
      }

      const pub = await setProjectPublic(id, true);
      if (!pub.success) {
        reportError(pub, messages.errors.publicAccess);
        return null;
      }
      setIsPublic(true);
      useCanvasStore.getState().setProjectIsPublic(true);
      signalProjectVisibilityChanged();
      return id;
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePublic = async (next: boolean) => {
    setIsPublic(next);
    const id = projectId ?? (await ensureSavedAndPublic());
    if (!id) {
      setIsPublic(false);
      return;
    }
    setBusy(true);
    const res = await setProjectPublic(id, next);
    setBusy(false);
    if (!res.success) {
      setIsPublic(!next);
      reportError(res, messages.errors.publicAccess);
      return;
    }
    useCanvasStore.getState().setProjectIsPublic(next);
    signalProjectVisibilityChanged();
  };

  const handleCopy = async () => {
    const id = projectId ?? (await ensureSavedAndPublic());
    if (!id || typeof window === "undefined") return;

    const url = `${window.location.origin}/view/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      trackEvent("share_link_copied", { projectId: id });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      reportError(new Error(messages.errors.copyLink), messages.errors.copyLink);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-3xl p-5">
        <DialogHeader className="space-y-1.5 border-b border-border/40 pb-3 text-left">
          <DialogTitle className="text-[13px] font-semibold tracking-tight">
            {t("title")}
          </DialogTitle>
          <DialogDescription className="text-[13px] text-muted-foreground">
            {t("description")} {t("descriptionOffHint")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 pt-2">
          {status !== "authenticated" ? (
            <p className="text-[13px] text-muted-foreground">
              {t("signInHint")}
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted/30 px-3 py-2.5">
                <div className="min-w-0">
                  <Label htmlFor="share-public" className="text-[13px] font-medium">
                    {t("publicLink")}
                  </Label>
                  <p className="text-[13px] text-muted-foreground">
                    {isPublic
                      ? `${t("anyoneCanOpen")}. ${t("communityHint")}`
                      : t("off")}
                  </p>
                </div>
                <Switch
                  id="share-public"
                  checked={isPublic}
                  disabled={busy}
                  onCheckedChange={(v) => void handleTogglePublic(v)}
                />
              </div>

              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={shareUrl || t("saveForLink")}
                  className="h-8 rounded-md border-border/60 bg-muted/40 font-mono text-[13px]"
                />
                <Button
                  size="sm"
                  onClick={() => void handleCopy()}
                  disabled={busy}
                  className="h-8 shrink-0 gap-1.5 rounded-md px-3 text-[13px]"
                >
                  {busy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>{t("copied")}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t("copy")}</span>
                    </>
                  )}
                </Button>
              </div>

              {!projectId && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 rounded-md text-[13px]"
                  disabled={busy}
                  onClick={() => void ensureSavedAndPublic()}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  {t("saveCreateLink")}
                </Button>
              )}
            </>
          )}

          {error && <p className="text-[13px] text-destructive">{error}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
