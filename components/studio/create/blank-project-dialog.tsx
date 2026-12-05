"use client";

import { useEffect, useState } from "react";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PrivacyPicker } from "@/components/studio/create/privacy-picker";
import { SlideCountPicker } from "@/components/studio/create/slide-count-picker";
import { StudioDialogField, StudioDialogFieldLabel } from "@/components/studio/ui/dialog-field";
import { CANVAS_RATIOS, STUDIO_RATIO_KEYS, type RatioKey } from "@/lib/types";
import {
  sidebarFieldInput,
  sidebarSelectTrigger,
} from "@/components/canvas/sidebar/sidebar-ui";

const RATIOS = STUDIO_RATIO_KEYS;

export type BlankProjectInput = {
  title: string;
  aspectRatio: RatioKey;
  slidesCount: number;
  isPublic: boolean;
};

const fieldClass = sidebarFieldInput;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  busy?: boolean;
  onSubmit: (input: BlankProjectInput) => void | Promise<void>;
};

export function BlankProjectDialog({
  open,
  onOpenChange,
  busy = false,
  onSubmit,
}: Props) {
  const t = useTranslations("studio.create");
  const [title, setTitle] = useState("");
  const [aspectRatio, setAspectRatio] = useState<RatioKey>("4:5");
  const [slidesCount, setSlidesCount] = useState(5);
  const [isPublic, setIsPublic] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setAspectRatio("4:5");
    setSlidesCount(5);
    setIsPublic(false);
    setSubmitting(false);
  }, [open]);

  const handleSubmit = async () => {
    if (submitting || busy) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim() || t("untitledCarousel"),
        aspectRatio,
        slidesCount,
        isPublic,
      });
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  const locked = submitting || busy;
  const dims = CANVAS_RATIOS[aspectRatio];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-[400px]">
        <DialogHeader className="space-y-1 px-5 pt-5 text-left">
          <DialogTitle className="text-base font-semibold tracking-tight">
            {t("blankDialogTitle")}
          </DialogTitle>
          <p className="text-[13px] text-muted-foreground">
            {t("blankDialogSubtitle")}
          </p>
        </DialogHeader>

        <div className="space-y-3 px-5 py-4">
          <label className="block space-y-1.5">
            <StudioDialogFieldLabel>{t("projectName")}</StudioDialogFieldLabel>
            <input
              className={fieldClass}
              value={title}
              disabled={locked}
              placeholder={t("untitledCarousel")}
              autoFocus
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void handleSubmit();
              }}
            />
          </label>

          <div className="space-y-1.5">
            <StudioDialogFieldLabel>{t("ratio")}</StudioDialogFieldLabel>
            <Select
              value={aspectRatio}
              disabled={locked}
              onValueChange={(v) => setAspectRatio(v as RatioKey)}
            >
              <SelectTrigger className={sidebarSelectTrigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-2xl p-1.5">
                {RATIOS.map((ratio) => {
                  const size = CANVAS_RATIOS[ratio];
                  return (
                    <SelectItem
                      key={ratio}
                      value={ratio}
                      className="text-[13px]"
                    >
                      {ratio}
                      <span className="ml-2 text-muted-foreground">
                        {size.width}×{size.height}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-muted-foreground">
              {dims.width}×{dims.height}px
            </p>
          </div>

          <StudioDialogField
            label={t("slidesCount")}
            action={
              <span className="text-[12px] font-normal tabular-nums text-muted-foreground">
                {slidesCount}
              </span>
            }
          >
            <SlideCountPicker
              value={slidesCount}
              disabled={locked}
              ariaLabel={t("slidesCount")}
              onChange={setSlidesCount}
            />
          </StudioDialogField>

          <PrivacyPicker
            isPublic={isPublic}
            disabled={locked}
            onChange={setIsPublic}
          />

          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              disabled={locked}
 className="flex-1 rounded-md border-none bg-muted/40 text-[13px] shadow-none hover:bg-muted/60"
              onClick={() => onOpenChange(false)}
            >
              {t("cancel")}
            </Button>
            <Button
              type="button"
              disabled={locked}
 className="flex-1 rounded-md border-none bg-primary text-[13px] text-primary-foreground shadow-none hover:bg-primary/90"
              onClick={() => void handleSubmit()}
            >
              {locked ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {t("creating")}
                </>
              ) : (
                t("createProject")
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
