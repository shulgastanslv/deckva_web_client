"use client";

import { useTranslations } from "next-intl";
import { AlignStartHorizontalIcon as AlignHorizontalJustifyStart } from "@/components/icons/align-start-horizontal";
import { AlignCenterHorizontalIcon as AlignHorizontalJustifyCenter } from "@/components/icons/align-center-horizontal";
import { AlignEndHorizontalIcon as AlignHorizontalJustifyEnd } from "@/components/icons/align-end-horizontal";
import { AlignStartVerticalIcon as AlignVerticalJustifyStart } from "@/components/icons/align-start-vertical";
import { AlignCenterVerticalIcon as AlignVerticalJustifyCenter } from "@/components/icons/align-center-vertical";
import { AlignEndVerticalIcon as AlignVerticalJustifyEnd } from "@/components/icons/align-end-vertical";
import { UnfoldHorizontalIcon as AlignHorizontalSpaceBetween } from "@/components/icons/unfold-horizontal";
import { UnfoldVerticalIcon as AlignVerticalSpaceBetween } from "@/components/icons/unfold-vertical";
import { controlH } from "@/components/ui/control";
import { cn } from "@/lib/utils";
import { ArrangeChip, ArrangeIconChip } from "@/components/canvas/right-sidebar/chips";
import { FieldLabel } from "@/components/canvas/right-sidebar/fields";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";

export function ArrangeBlock() {
  const t = useTranslations("editor.inspector");
  const tc = useTranslations("common");
  const { alignSelection, groupSelected, copyStyle, pasteStyle, copiedStyle } = useInspector();

  return (
    <div className="space-y-2.5 px-3.5">
      <FieldLabel>{t("arrange")}</FieldLabel>
      <div className={cn("flex gap-1.5", controlH)}>
        {(
          [
            ["left", t("alignLeft"), AlignHorizontalJustifyStart],
            ["center", t("alignCenter"), AlignHorizontalJustifyCenter],
            ["right", t("alignRight"), AlignHorizontalJustifyEnd],
          ] as const
        ).map(([mode, label, Icon]) => (
          <ArrangeIconChip key={mode} icon={Icon} title={label} onClick={() => alignSelection(mode)} />
        ))}
        <ArrangeIconChip
          icon={AlignHorizontalSpaceBetween}
          title={t("distributeX")}
          onClick={() => alignSelection("distribute-x")}
        />
      </div>
      <div className={cn("flex gap-1.5", controlH)}>
        {(
          [
            ["top", t("alignTop"), AlignVerticalJustifyStart],
            ["middle", t("alignMiddle"), AlignVerticalJustifyCenter],
            ["bottom", t("alignBottom"), AlignVerticalJustifyEnd],
          ] as const
        ).map(([mode, label, Icon]) => (
          <ArrangeIconChip key={mode} icon={Icon} title={label} onClick={() => alignSelection(mode)} />
        ))}
        <ArrangeIconChip
          icon={AlignVerticalSpaceBetween}
          title={t("distributeY")}
          onClick={() => alignSelection("distribute-y")}
        />
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        <ArrangeChip onClick={groupSelected} title={tc("group")}>
          {tc("group")}
        </ArrangeChip>
        <ArrangeChip onClick={copyStyle} title={t("copyStyle")}>
          {tc("copy")}
        </ArrangeChip>
        <ArrangeChip onClick={pasteStyle} disabled={!copiedStyle} title={t("pasteStyle")}>
          {t("paste")}
        </ArrangeChip>
      </div>
    </div>
  );
}
