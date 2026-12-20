"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import {
  dismissProductRating,
  getAccountPrompts,
  saveAcquisition,
  saveProductRating,
} from "@/actions/account-prompts";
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
import { Textarea } from "@/components/ui/textarea";
import {
  ACQUISITION_SOURCES,
  type AcquisitionSource,
} from "@/lib/account/prompts";
import { cn } from "@/lib/utils";
import { useBusEvent } from "@/store/events";

const SOURCE_OPTIONS = ACQUISITION_SOURCES.filter(
  (source) => source !== "skipped",
);

export function AccountPrompts() {
  const t = useTranslations("prompts");
  const { status } = useSession();
  const pathname = usePathname();
  const [askAcquisition, setAskAcquisition] = useState(false);
  const [askRating, setAskRating] = useState(false);
  const [source, setSource] = useState<AcquisitionSource | null>(null);
  const [note, setNote] = useState("");
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (status !== "authenticated") {
      setAskAcquisition(false);
      setAskRating(false);
      return;
    }
    if (pathname?.startsWith("/admin")) return;
    const result = await getAccountPrompts();
    if (result.success === false) return;
    setAskAcquisition(result.askAcquisition);
    setAskRating(result.askRating);
  }, [pathname, status]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useBusEvent("generationCompleted", () => {
    void refresh();
  });

  const submitAcquisition = async (next: AcquisitionSource) => {
    setBusy(true);
    try {
      const result = await saveAcquisition({
        source: next,
        note: next === "other" ? note : undefined,
      });
      if (result.success === false) return;
      setAskAcquisition(false);
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const submitRating = async () => {
    if (rating < 1) return;
    setBusy(true);
    try {
      const result = await saveProductRating({
        rating,
        message: message.trim() || undefined,
      });
      if (result.success === false) return;
      setAskRating(false);
    } finally {
      setBusy(false);
    }
  };

  const skipRating = async () => {
    setBusy(true);
    try {
      await dismissProductRating();
      setAskRating(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Dialog open={askAcquisition}>
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("acquisitionTitle")}</DialogTitle>
            <DialogDescription>{t("acquisitionHint")}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-2">
            {SOURCE_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={cn(
                  "rounded-md bg-muted/40 px-3 py-2 text-[13px] font-normal text-foreground hover:bg-muted/60",
                  source === option && "bg-muted/60",
                )}
                onClick={() => setSource(option)}
              >
                {t(`source.${option}`)}
              </button>
            ))}
          </div>
          {source === "other" ? (
            <Input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={t("acquisitionOther")}
            />
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={() => void submitAcquisition("skipped")}
            >
              {t("skip")}
            </Button>
            <Button
              type="button"
              disabled={busy || !source}
              onClick={() => source && void submitAcquisition(source)}
            >
              {t("continue")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={askRating && !askAcquisition}
        onOpenChange={(open) => {
          if (!open && !busy) void skipRating();
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("ratingTitle")}</DialogTitle>
            <DialogDescription>{t("ratingHint")}</DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                aria-label={t("ratingValue", { n: value })}
                className={cn(
                  "rounded-md bg-muted/40 px-3 py-2 text-[13px] font-normal text-foreground hover:bg-muted/60",
                  rating === value && "bg-foreground text-background hover:bg-foreground",
                )}
                onClick={() => setRating(value)}
              >
                {value}
              </button>
            ))}
          </div>
          <Textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={t("ratingPlaceholder")}
            className="rounded-md border-0 bg-muted/40 shadow-none"
          />
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={() => void skipRating()}
            >
              {t("later")}
            </Button>
            <Button
              type="button"
              disabled={busy || rating < 1}
              onClick={() => void submitRating()}
            >
              {t("send")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
