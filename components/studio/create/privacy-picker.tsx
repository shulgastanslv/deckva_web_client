"use client";

import { useTranslations } from "next-intl";

import { StudioDialogFieldLabel } from "@/components/studio/ui/dialog-field";
import { sidebarSelectTrigger } from "@/components/canvas/sidebar/sidebar-ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function PrivacyPicker({
  isPublic,
  disabled,
  onChange,
}: {
  isPublic: boolean;
  disabled?: boolean;
  onChange: (isPublic: boolean) => void;
}) {
  const t = useTranslations("studio.create");

  return (
    <div className="space-y-1.5">
      <StudioDialogFieldLabel>{t("privacy")}</StudioDialogFieldLabel>
      <Select
        value={isPublic ? "public" : "private"}
        disabled={disabled}
        onValueChange={(value) => onChange(value === "public")}
      >
        <SelectTrigger className={sidebarSelectTrigger}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-2xl p-1.5">
          <SelectItem value="private" className="text-[13px] font-normal">
            {t("private")}
          </SelectItem>
          <SelectItem value="public" className="text-[13px] font-normal">
            {t("public")}
          </SelectItem>
        </SelectContent>
      </Select>
      <p className="text-[11px] text-muted-foreground">
        {isPublic ? t("publicHint") : t("privateHint")}
      </p>
    </div>
  );
}
