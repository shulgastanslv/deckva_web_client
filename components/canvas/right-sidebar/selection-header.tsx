"use client";

import { useTranslations } from "next-intl";
import { ArrowUpRightIcon as ArrowBendUpRightIcon } from "@/components/icons/arrow-up-right";
import { ArrowDownLeftIcon as ArrowBendDownLeftIcon } from "@/components/icons/arrow-down-left";
import { CopyIcon as Copy } from "@/components/icons/copy";
import { ClipboardIcon as ClipboardPaste } from "@/components/icons/clipboard";
import { LockIcon as Lock } from "@/components/icons/lock";
import { UnlockIcon as Unlock } from "@/components/icons/unlock";
import { Button } from "@/components/ui/button";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";
import { btnRound } from "@/components/canvas/right-sidebar/types";

export function SelectionHeader() {
  const t = useTranslations("editor.inspector");
  const api = useInspector();
  const locked = Boolean(api.formValues?.isLocked);

  return (
    <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-3.5">
      <div className="min-w-0 flex-1 p-2">
        <span className="block truncate text-[13px] font-semibold tracking-tight text-foreground">
          {api.panelTitle}
        </span>
        {api.isMulti ? (
          <span className="block truncate text-[11px] text-muted-foreground">
            {api.selectedCount} objects
          </span>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        {!api.isMulti ? (
          <>
            <OrderButton label={t("bringForward")} onClick={api.bringForward}>
              <ArrowBendUpRightIcon className="size-4" />
            </OrderButton>
            <OrderButton label={t("sendBack")} onClick={api.sendBackward}>
              <ArrowBendDownLeftIcon className="size-4" />
            </OrderButton>
            <OrderButton label={t("copyStyle")} onClick={api.copyStyle}>
              <Copy className="size-4" />
            </OrderButton>
            <OrderButton label={t("pasteStyle")} onClick={api.pasteStyle} disabled={!api.copiedStyle}>
              <ClipboardPaste className="size-4" />
            </OrderButton>
          </>
        ) : null}
        {api.formValues ? (
          <OrderButton label={locked ? t("unlock") : t("lock")} onClick={api.toggleLock} secondary={locked}>
            {locked ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
          </OrderButton>
        ) : null}
      </div>
    </div>
  );
}

function OrderButton({
  label,
  onClick,
  disabled,
  secondary,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  secondary?: boolean;
  children: React.ReactNode;
}) {
  return (
    <SidebarTip label={label} side="bottom">
      <Button
        type="button"
        variant={secondary ? "secondary" : "ghost"}
        size="icon"
        className={`size-9 text-muted-foreground hover:text-foreground ${btnRound}`}
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
      >
        {children}
      </Button>
    </SidebarTip>
  );
}
