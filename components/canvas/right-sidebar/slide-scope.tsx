"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { useCanvasStore } from "@/store/useCanvasStore";
import { btnRound } from "@/components/canvas/right-sidebar/types";

export function SlideScope({
  prompt,
  onAll,
  onMarked,
  onThis,
  compact,
}: {
  prompt: string;
  onAll: () => void;
  onMarked: () => void;
  onThis: () => void;
  /** Inline strip for the floating selection toolbar. */
  compact?: boolean;
}) {
  const t = useTranslations("editor.inspector");
  const markedSlideIds = useCanvasStore((s) => s.markedSlideIds);
  const markedLabel = markedSlideIds.length === 0 ? t("markHint") : t("updateMarked");

  return (
    <div
      className={
        compact
          ? "flex max-w-[min(920px,calc(100vw-24px))] flex-col gap-1.5 rounded-md border border-border/50 bg-background p-2 shadow-sm"
          : "flex flex-col gap-2 rounded-2xl bg-muted/40 p-2.5"
      }
    >
      <p className="text-[13px] leading-snug text-foreground">{prompt}</p>
      <div className="flex gap-1">
        <ScopeButton label={t("all")} onClick={onAll}>
          {t("all")}
        </ScopeButton>
        <ScopeButton label={markedLabel} onClick={onMarked} disabled={markedSlideIds.length === 0} muted>
          {t("marked")}
        </ScopeButton>
        <ScopeButton label={t("this")} onClick={onThis} ghost>
          {t("this")}
        </ScopeButton>
      </div>
    </div>
  );
}

function ScopeButton({
  label,
  onClick,
  disabled,
  muted,
  ghost,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  muted?: boolean;
  ghost?: boolean;
  children: React.ReactNode;
}) {
  return (
    <SidebarTip label={label} className="min-w-0 flex-1">
      <Button
        type="button"
        variant={muted || ghost ? "ghost" : "default"}
        size="sm"
        className={`w-full text-[13px] ${muted ? "bg-background/60" : ""} ${btnRound}`}
        disabled={disabled}
        onClick={onClick}
      >
        {children}
      </Button>
    </SidebarTip>
  );
}
