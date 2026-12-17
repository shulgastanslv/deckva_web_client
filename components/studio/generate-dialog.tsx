"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { listAiStyles, type AiStyleInfo } from "@/actions/generate-canvas";
import {
  STYLE_AUTO,
  StudioStylePicker,
} from "@/components/studio/studio-style-picker";
import { SlideCountPicker } from "@/components/studio/slides-count-picker";
import {
  sidebarSegmented,
  sidebarSegmentedItem,
  sidebarSegmentedItemActive,
  sidebarSegmentedItemIdle,
} from "@/components/studio/ui/sidebar-ui";
import { Button } from "@/components/ui/button";
import {
  ResponsiveModal,
  ResponsiveModalDescription,
  ResponsiveModalFooter,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type GenerateDialogValues = {
  title: string;
  slidesCount: number;
  styleName: string | null;
  isPublic: boolean;
};

export function GenerateDialog({
  open,
  onOpenChange,
  topic,
  initialTitle,
  initialStyleName = null,
  busy = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topic: string;
  initialTitle?: string;
  initialStyleName?: string | null;
  busy?: boolean;
  onConfirm: (values: GenerateDialogValues) => void | Promise<void>;
}) {
  const t = useTranslations("studio.prompt");
  const tCreate = useTranslations("studio.create");
  const [title, setTitle] = useState("");
  const [slidesCount, setSlidesCount] = useState<number>(6);
  const [styleName, setStyleName] = useState<string>(STYLE_AUTO);
  const [isPublic, setIsPublic] = useState(false);
  const [styles, setStyles] = useState<AiStyleInfo[]>([]);
  const [stylesLoading, setStylesLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle((initialTitle ?? topic).trim().slice(0, 120));
    setSlidesCount(6);
    setStyleName(STYLE_AUTO);
    setIsPublic(false);
  }, [open, initialTitle, topic]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setStylesLoading(true);
    void listAiStyles()
      .then((result) => {
        if (cancelled) return;
        if (result.success) {
          setStyles(result.styles);
          const preferred = initialStyleName?.trim();
          if (
            preferred &&
            result.styles.some((item) => item.name === preferred)
          ) {
            setStyleName(preferred);
          }
        } else {
          setStyles([]);
        }
      })
      .finally(() => {
        if (!cancelled) setStylesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, initialStyleName]);

  const canConfirm =
    title.trim().length > 0 && topic.trim().length >= 2 && !busy;

  const confirm = () => {
    if (!canConfirm) return;
    void onConfirm({
      title: title.trim(),
      slidesCount,
      styleName: styleName === STYLE_AUTO ? null : styleName,
      isPublic,
    });
  };

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      contentClassName="md:max-w-md"
      showCloseButton
    >
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>{t("generateDialogTitle")}</ResponsiveModalTitle>
          <ResponsiveModalDescription>
            {t("generateDialogSubtitle")}
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>

        <div className="flex flex-col gap-4 px-1 py-1">
          <div className="flex flex-col gap-2">
            <Label htmlFor="generate-title">{tCreate("canvasName")}</Label>
            <Input
              id="generate-title"
              value={title}
              disabled={busy}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={tCreate("untitledCarousel")}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter" && canConfirm) {
                  e.preventDefault();
                  confirm();
                }
              }}
            />
            <p className="line-clamp-2 text-[12px] text-muted-foreground">
              {topic}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label className="flex items-center justify-between gap-2">
              <span>{t("slidesCount")}</span>
              <span className="tabular-nums text-muted-foreground">
                {slidesCount}
              </span>
            </Label>
            <SlideCountPicker
              value={slidesCount}
              onChange={setSlidesCount}
              disabled={busy}
              ariaLabel={t("slidesCount")}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>{t("preferredStyle")}</Label>
            <StudioStylePicker
              value={styleName}
              styles={styles}
              loading={stylesLoading}
              disabled={busy}
              onChange={setStyleName}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>{tCreate("privacy")}</Label>
            <div
              className={sidebarSegmented}
              role="group"
              aria-label={tCreate("privacy")}
            >
              <button
                type="button"
                disabled={busy}
                className={cn(
                  sidebarSegmentedItem,
                  !isPublic
                    ? sidebarSegmentedItemActive
                    : sidebarSegmentedItemIdle,
                )}
                onClick={() => setIsPublic(false)}
              >
                {tCreate("private")}
              </button>
              <button
                type="button"
                disabled={busy}
                className={cn(
                  sidebarSegmentedItem,
                  isPublic
                    ? sidebarSegmentedItemActive
                    : sidebarSegmentedItemIdle,
                )}
                onClick={() => setIsPublic(true)}
              >
                {tCreate("public")}
              </button>
            </div>
          </div>
        </div>

        <ResponsiveModalFooter className="rounded-none border-0 bg-transparent px-0 py-0">
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            {tCreate("cancel")}
          </Button>
          <Button type="button" disabled={!canConfirm} onClick={confirm}>
            {busy ? t("generating") : t("generateConfirm")}
          </Button>
        </ResponsiveModalFooter>
    </ResponsiveModal>
  );
}
