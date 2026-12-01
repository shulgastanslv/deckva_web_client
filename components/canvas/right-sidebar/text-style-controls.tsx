"use client";

import { useTranslations } from "next-intl";
import { BoldIcon as Bold } from "@/components/icons/bold";
import { ItalicIcon as Italic } from "@/components/icons/italic";
import { UnderlineIcon as Underline } from "@/components/icons/underline";
import { Button } from "@/components/ui/button";
import { SidebarTip } from "@/components/canvas/sidebar-tip";
import { TextRefactorMenu } from "@/components/canvas/text-refactor-menu";
import { ToolCluster } from "@/components/canvas/right-sidebar/chips";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";
import { btnRound } from "@/components/canvas/right-sidebar/types";

export function TextStyleControls({ clusterClassName }: { clusterClassName?: string }) {
  const t = useTranslations("editor.inspector");
  const { formValues, toggleTextStyle, applyTextRefactor, noteStyleEdit } = useInspector();
  if (!formValues) return null;

  const itemClass = clusterClassName ? `size-9 ${btnRound}` : `size-9 ${btnRound}`;
  const tipClass = clusterClassName ? "h-full min-w-0 flex-1" : undefined;

  return (
    <ToolCluster className={clusterClassName}>
      <StyleButton
        label={t("bold")}
        active={formValues.isBold}
        tipClass={tipClass}
        className={itemClass}
        onClick={() => {
          toggleTextStyle("bold");
          noteStyleEdit();
        }}
      >
        <Bold className="size-5" />
      </StyleButton>
      <StyleButton
        label={t("italic")}
        active={formValues.isItalic}
        tipClass={tipClass}
        className={itemClass}
        onClick={() => toggleTextStyle("italic")}
      >
        <Italic className="size-5" />
      </StyleButton>
      <StyleButton
        label={t("underline")}
        active={formValues.isUnderline}
        tipClass={tipClass}
        className={itemClass}
        onClick={() => toggleTextStyle("underline")}
      >
        <Underline className="size-5" />
      </StyleButton>
      <TextRefactorMenu
        compact
        disabled={!formValues.text?.trim()}
        onRefactor={applyTextRefactor}
      />
    </ToolCluster>
  );
}

function StyleButton({
  label,
  active,
  onClick,
  className,
  tipClass,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  className: string;
  tipClass?: string;
  children: React.ReactNode;
}) {
  return (
    <SidebarTip label={label} className={tipClass}>
      <Button
        type="button"
        variant={active ? "secondary" : "ghost"}
        size="icon"
        className={className}
        onClick={onClick}
        aria-label={label}
      >
        {children}
      </Button>
    </SidebarTip>
  );
}
