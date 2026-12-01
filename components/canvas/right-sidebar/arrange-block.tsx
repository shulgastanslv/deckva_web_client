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
import { CollapsibleGroup } from "@/components/ui/collapsible-group";
import { controlH } from "@/components/ui/control";
import { cn } from "@/lib/utils";
import { ArrangeIconChip } from "@/components/canvas/right-sidebar/chips";
import { FieldLabel } from "@/components/canvas/right-sidebar/fields";
import { useInspector } from "@/components/canvas/right-sidebar/inspector-context";
import type { ObjectAlign } from "@/lib/canvas/align";

function AlignRow({
  label,
  actions,
}: {
  label: string;
  actions: ReadonlyArray<{
    mode: ObjectAlign;
    title: string;
    icon: React.ElementType;
  }>;
}) {
  const { alignSelection } = useInspector();
  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      <div className={cn("flex gap-1.5", controlH)}>
        {actions.map(({ mode, title, icon: Icon }) => (
          <ArrangeIconChip
            key={mode}
            icon={Icon}
            title={title}
            onClick={() => alignSelection(mode)}
          />
        ))}
      </div>
    </div>
  );
}

export function ArrangeBlock() {
  const t = useTranslations("editor.inspector");

  return (
    <CollapsibleGroup id="rs-arrange" title={t("arrange")} defaultOpen>
      <AlignRow
        label={t("alignHorizontal")}
        actions={[
          { mode: "left", title: t("alignLeft"), icon: AlignHorizontalJustifyStart },
          { mode: "center", title: t("alignCenter"), icon: AlignHorizontalJustifyCenter },
          { mode: "right", title: t("alignRight"), icon: AlignHorizontalJustifyEnd },
          {
            mode: "distribute-x",
            title: t("distributeHorizontal"),
            icon: AlignHorizontalSpaceBetween,
          },
        ]}
      />
      <AlignRow
        label={t("alignVertical")}
        actions={[
          { mode: "top", title: t("alignTop"), icon: AlignVerticalJustifyStart },
          { mode: "middle", title: t("alignMiddle"), icon: AlignVerticalJustifyCenter },
          { mode: "bottom", title: t("alignBottom"), icon: AlignVerticalJustifyEnd },
          {
            mode: "distribute-y",
            title: t("distributeVertical"),
            icon: AlignVerticalSpaceBetween,
          },
        ]}
      />
      <p className="text-[12px] leading-snug text-muted-foreground">{t("arrangeHint")}</p>
    </CollapsibleGroup>
  );
}
