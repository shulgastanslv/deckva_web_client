"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { ThinkingIndicator } from "@/components/thinking-indicator";

import {
  sidebarSelectTrigger,
  sidebarTextarea,
} from "@/components/canvas/sidebar/sidebar-ui";
import { AiModelIcon } from "@/components/studio/brand-icon";
import { PrivacyPicker } from "@/components/studio/create/privacy-picker";
import { SlideCountPicker } from "@/components/studio/create/slide-count-picker";
import {
  StudioDialogField,
  StudioDialogFieldLabel,
} from "@/components/studio/ui/dialog-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { AiModelInfo } from "@/lib/ai/types";
import { CANVAS_RATIOS, STUDIO_RATIO_KEYS, type RatioKey } from "@/lib/types";
import { cn } from "@/lib/utils";

const PROMPT_LANGUAGES = ["ru", "en"] as const;
const RATIO_OPTIONS = STUDIO_RATIO_KEYS;
const HANDLE_SEEDS = [
  "@coach",
  "@founder",
  "@creator",
  "@studio",
  "@brand",
  "@design",
  "@product",
  "@growth",
  "@agency",
  "@maker",
  "@writer",
  "@mentor",
] as const;

export function pickRandomHandle(): string {
  return HANDLE_SEEDS[Math.floor(Math.random() * HANDLE_SEEDS.length)]!;
}

function normalizeHandle(raw: string): string {
  const trimmed = raw.trim().replace(/^@+/, "");
  if (!trimmed) return "";
  return `@${trimmed}`;
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  busy?: boolean;
  topic: string;
  onTopicChange: (value: string) => void;
  language: string;
  onLanguageChange: (value: string) => void;
  aspectRatio: RatioKey;
  onAspectRatioChange: (value: RatioKey) => void;
  slidesCount: number;
  onSlidesCountChange: (value: number) => void;
  handle: string;
  onHandleChange: (value: string) => void;
  showHandle: boolean;
  onShowHandleChange: (value: boolean) => void;
  models?: AiModelInfo[];
  modelId?: string;
  modelName?: string;
  onModelChange?: (modelId: string) => void;
  useBrandKit?: boolean;
  onUseBrandKitChange?: (value: boolean) => void;
  isPublic?: boolean;
  onIsPublicChange?: (value: boolean) => void;
  /** Optional skill/context tip shown under the topic field. */
  hint?: string;
  onConfirm: () => void;
};

export function GenerateOptionsDialog({
  open,
  onOpenChange,
  busy = false,
  topic,
  onTopicChange,
  language,
  onLanguageChange,
  aspectRatio,
  onAspectRatioChange,
  slidesCount,
  onSlidesCountChange,
  handle,
  onHandleChange,
  showHandle,
  onShowHandleChange,
  models = [],
  modelId,
  modelName,
  onModelChange,
  useBrandKit = false,
  onUseBrandKitChange,
  isPublic = false,
  onIsPublicChange,
  hint,
  onConfirm,
}: Props) {
  const t = useTranslations("studio.prompt");
  const tc = useTranslations("common");
  const locked = busy;
  const canConfirm = topic.trim().length > 0 && !locked;
  const [thinkStartedAt, setThinkStartedAt] = useState<number | undefined>();
  const canPickModel = Boolean(onModelChange) && models.length > 0;

  useEffect(() => {
    if (!locked) return;
    setThinkStartedAt(Date.now());
  }, [locked]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-1rem)] w-[calc(100%-1rem)] max-w-[calc(100%-1rem)] flex-col gap-0 overflow-hidden rounded-3xl border-border/50 p-0 shadow-none max-md:!top-auto max-md:!bottom-[max(0.5rem,env(safe-area-inset-bottom))] max-md:!translate-y-0 sm:max-w-[450px]">
        <DialogHeader className="shrink-0 px-4 pt-5 pr-12 text-left sm:px-5">
          <DialogTitle className="text-base font-semibold tracking-tight">
            {t("generateDialogTitle")}
          </DialogTitle>
          <DialogDescription>{t("generateDialogSubtitle")}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pt-4 pb-5 sm:px-5">
          <StudioDialogField label={t("model")}>
            {canPickModel ? (
              <Select
                value={modelId || undefined}
                disabled={locked}
                onValueChange={(next) => onModelChange?.(next)}
              >
                <SelectTrigger className={sidebarSelectTrigger}>
                  <SelectValue placeholder={t("model")} />
                </SelectTrigger>
                <SelectContent className="rounded-2xl p-1.5">
                  {models.map((model) => (
                    <SelectItem
                      key={model.modelId}
                      value={model.modelId}
                      className="rounded-md py-2.5 pl-3.5 pr-10 text-[13px] font-normal focus:bg-muted/50"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2">
                        <AiModelIcon modelId={model.modelId} />
                        <span className="truncate">{model.displayName}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="flex h-10 min-w-0 items-center gap-2.5 rounded-md bg-muted/40 px-3.5">
                {modelId ? <AiModelIcon modelId={modelId} /> : null}
                <span className="truncate text-[13px] font-normal text-foreground">
                  {modelName || t("model")}
                </span>
              </div>
            )}
          </StudioDialogField>

          <div className="space-y-1.5">
            <StudioDialogFieldLabel>{t("topic")}</StudioDialogFieldLabel>
            <textarea
              value={topic}
              disabled={locked}
              rows={2}
              placeholder={t("topicPlaceholder")}
              aria-label={t("topic")}
              className={cn(sidebarTextarea, "min-h-16")}
              onChange={(e) => onTopicChange(e.target.value)}
            />
          </div>

          {hint ? (
            <p className="text-[12px] leading-snug text-muted-foreground">
              {hint}
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
            <StudioDialogField label={t("language")}>
              <Select
                value={language === "en" ? "en" : "ru"}
                disabled={locked}
                onValueChange={onLanguageChange}
              >
                <SelectTrigger className={sidebarSelectTrigger}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl p-1.5">
                  {PROMPT_LANGUAGES.map((code) => (
                    <SelectItem
                      key={code}
                      value={code}
                      className="rounded-md py-2.5 pl-3.5 pr-10 text-[13px] font-normal focus:bg-muted/50"
                    >
                      {code.toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </StudioDialogField>

            <StudioDialogField label={t("ratio")}>
              <Select
                value={aspectRatio}
                disabled={locked}
                onValueChange={(v) => onAspectRatioChange(v as RatioKey)}
              >
                <SelectTrigger className={sidebarSelectTrigger}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl p-1.5">
                  {RATIO_OPTIONS.map((ratio) => {
                    const size = CANVAS_RATIOS[ratio];
                    return (
                      <SelectItem
                        key={ratio}
                        value={ratio}
                        className="rounded-md py-2.5 pl-3.5 pr-10 text-[13px] font-normal focus:bg-muted/50"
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
            </StudioDialogField>
          </div>

          <StudioDialogField
            label={t("handle")}
            action={
              <Switch
                checked={showHandle}
                disabled={locked}
                onCheckedChange={onShowHandleChange}
                aria-label={t("showHandle")}
              />
            }
          >
            <Input
              value={handle}
              disabled={locked || !showHandle}
              placeholder={t("handlePlaceholder")}
              className={cn(!showHandle && "opacity-50")}
              onChange={(e) => onHandleChange(e.target.value)}
              onBlur={() => {
                const next = normalizeHandle(handle);
                if (next !== handle) onHandleChange(next);
              }}
            />
          </StudioDialogField>

          {onUseBrandKitChange ? (
            <div className="flex items-center justify-between gap-3 rounded-md bg-muted/40 px-3.5 py-2.5">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[13px] font-normal text-foreground">
                  {t("useBrandKit")}
                </p>
                <p className="text-[12px] leading-snug text-muted-foreground">
                  {t("useBrandKitHint")}
                </p>
              </div>
              <Switch
                checked={useBrandKit}
                disabled={locked}
                onCheckedChange={onUseBrandKitChange}
                aria-label={t("useBrandKit")}
              />
            </div>
          ) : null}

          {onIsPublicChange ? (
            <PrivacyPicker
              isPublic={isPublic}
              disabled={locked}
              onChange={onIsPublicChange}
            />
          ) : null}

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
              onChange={onSlidesCountChange}
            />
          </StudioDialogField>

          {locked ? (
            <ThinkingIndicator
              variant="orbit"
              status="running"
              label={t("generating")}
              startedAt={thinkStartedAt}
            />
          ) : null}

          <div className="sticky bottom-0 flex gap-2 bg-background pt-1">
            <Button
              type="button"
              variant="secondary"
              disabled={locked}
              className="flex-1 font-normal"
              onClick={() => onOpenChange(false)}
            >
              {tc("cancel")}
            </Button>
            <Button
              type="button"
              disabled={!canConfirm}
              className="flex-1 font-normal"
              onClick={onConfirm}
            >
              {t("generateConfirm")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
