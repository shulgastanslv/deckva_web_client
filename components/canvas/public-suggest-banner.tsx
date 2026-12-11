"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { GlobeIcon as Globe } from "@/components/icons/globe";

import { setProjectPublic } from "@/actions/projects";
import { Button } from "@/components/ui/button";
import {
  isPublicSuggestHidden,
  setPublicSuggestHidden,
} from "@/lib/studio/public-suggest-prefs";
import { signalProjectVisibilityChanged } from "@/lib/studio/queries";
import { reportError } from "@/lib/report-error";
import { messages } from "@/lib/messages";
import { cn } from "@/lib/utils";
import { useCanvasStore } from "@/store/useCanvasStore";

/** Soft tip for private projects. “Not now” = this visit; “Don’t show again” = forever. */
export function PublicSuggestBanner() {
  const t = useTranslations("editor.publicSuggest");
  const projectId = useCanvasStore((s) => s.currentProjectId);
  const isPublic = useCanvasStore((s) => s.projectIsPublic);
  const isLoading = useCanvasStore((s) => s.isLoadingProject);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hiddenForVisit, setHiddenForVisit] = useState(false);
  const [hiddenForever, setHiddenForever] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setReady(true);
    setHiddenForever(isPublicSuggestHidden());
    const onPrefs = (event: Event) => {
      const hidden = (event as CustomEvent<{ hidden?: boolean }>).detail?.hidden;
      setHiddenForever(typeof hidden === "boolean" ? hidden : isPublicSuggestHidden());
    };
    window.addEventListener("studio:public-suggest-prefs", onPrefs);
    return () => window.removeEventListener("studio:public-suggest-prefs", onPrefs);
  }, []);

  useEffect(() => {
    setHiddenForVisit(false);
  }, [projectId]);

  const show =
    ready &&
    Boolean(projectId) &&
    !isLoading &&
    !isPublic &&
    !hiddenForVisit &&
    !hiddenForever;

  useEffect(() => {
    if (!show) {
      setVisible(false);
      return;
    }
    const id = window.setTimeout(() => setVisible(true), 40);
    return () => window.clearTimeout(id);
  }, [show]);

  if (!show) return null;

  const dismissVisit = () => setHiddenForVisit(true);

  const dismissForever = () => {
    setPublicSuggestHidden(true);
    setHiddenForever(true);
    setHiddenForVisit(true);
  };

  const makePublic = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await setProjectPublic(projectId!, true);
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
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3 md:bottom-6">
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-auto w-full max-w-[22rem] origin-bottom rounded-2xl bg-background p-3.5 shadow-sm ring-1 ring-border/50",
          "transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
          visible
            ? "translate-y-0 opacity-100"
            : "translate-y-2 opacity-0",
        )}
      >
        <div className="flex gap-3">
          <div
            className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-muted/50 text-foreground"
            aria-hidden
          >
            <Globe className="size-5 stroke-[1.5]" />
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-[13px] font-medium leading-snug text-foreground">
                {t("title")}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                {t("description")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                className="rounded-md px-3 text-[13px] font-normal"
                disabled={busy}
                onClick={() => void makePublic()}
              >
                {busy ? t("publishing") : t("makePublic")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-md px-2.5 text-[13px] font-normal text-muted-foreground"
                disabled={busy}
                onClick={dismissVisit}
              >
                {t("notNow")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-md px-2.5 text-[13px] font-normal text-muted-foreground"
                disabled={busy}
                onClick={dismissForever}
              >
                {t("dontShowAgain")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
