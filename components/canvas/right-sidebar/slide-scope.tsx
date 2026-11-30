"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";
import { btnRound } from "@/components/canvas/right-sidebar/types";

export function SlideScope({
  prompt,
  onAll,
  onMarked,
  onThis,
}: {
  prompt: string;
  onAll: () => void;
  onMarked: () => void;
  onThis: () => void;
}) {
  const t = useTranslations("editor.inspector");
  const { markedSlideIds } = useInspector();
  const markedLabel = markedSlideIds.length === 0 ? t("markHint") : t("updateMarked");

  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-muted/40 p-2.5">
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
