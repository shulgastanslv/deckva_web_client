"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { XIcon as X } from "@/components/icons/x";

import { setProjectPublic } from "@/actions/projects";
import { Button } from "@/components/ui/button";
import { signalProjectVisibilityChanged } from "@/lib/studio/queries";
import { reportError } from "@/lib/report-error";
import { messages } from "@/lib/messages";
import { useCanvasStore } from "@/store/useCanvasStore";

const DISMISS_KEY = "deckva.public-suggest.dismissed";

function isPermanentlyDismissed() {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function markPermanentlyDismissed() {
  try {
    window.localStorage.setItem(DISMISS_KEY, "1");
  } catch {
    // ignore quota / private mode
  }
}

/**
 * Soft tip on each editor visit for private projects.
 * "Not now" hides for this visit; "Don't show again" persists in localStorage.
 */
export function PublicSuggestBanner() {
  const t = useTranslations("editor.publicSuggest");
  const projectId = useCanvasStore((s) => s.currentProjectId);
  const isPublic = useCanvasStore((s) => s.projectIsPublic);
  const isLoading = useCanvasStore((s) => s.isLoadingProject);
  const [ready, setReady] = useState(false);
  const [hiddenForVisit, setHiddenForVisit] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  // Fresh project visit → allow the tip again (unless permanently dismissed).
  useEffect(() => {
    setHiddenForVisit(false);
  }, [projectId]);

  if (!ready || !projectId || isLoading || isPublic || hiddenForVisit) {
    return null;
  }
  if (isPermanentlyDismissed()) return null;

  const dismissVisit = () => setHiddenForVisit(true);

  const dismissForever = () => {
    markPermanentlyDismissed();
    setHiddenForVisit(true);
  };

  const makePublic = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await setProjectPublic(projectId, true);
      if (res.success === false) {
        reportError(new Error(res.error), res.error);
        return;
      }
      useCanvasStore.getState().setProjectIsPublic(true);
      signalProjectVisibilityChanged();
      setHiddenForVisit(true);
    } catch (err) {
      reportError(err, messages.errors.saveCarousel);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3 md:bottom-5">
      <div className="pointer-events-auto flex w-full max-w-lg items-start gap-3 rounded-md bg-background px-3.5 py-3 shadow-sm ring-1 ring-border/50 dark:ring-border/50">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-foreground">{t("title")}</p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">
            {t("body")}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              className="rounded-md px-3 text-[13px] font-normal"
              disabled={busy}
              onClick={() => void makePublic()}
            >
              {t("makePublic")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="rounded-md px-3 text-[13px] font-normal"
              disabled={busy}
              onClick={dismissVisit}
            >
              {t("notNow")}
            </Button>
            <button
              type="button"
              disabled={busy}
              onClick={dismissForever}
              className="rounded-md px-2.5 py-1.5 text-[12px] font-normal text-muted-foreground hover:bg-muted/40 hover:text-foreground"
            >
              {t("dontShowAgain")}
            </button>
          </div>
        </div>
        <button
          type="button"
          aria-label={t("notNow")}
          disabled={busy}
          onClick={dismissVisit}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/40 hover:text-foreground"
        >
          <X className="size-4 stroke-[1.5]" />
        </button>
      </div>
    </div>
  );
}
