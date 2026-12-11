"use client";

import {
  useEffect,
  useState,
  type ComponentType,
  type SVGProps,
} from "react";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { HeartIcon as Heart } from "@/components/icons/heart";
import { MegaphoneIcon as Megaphone } from "@/components/icons/megaphone";
import { PaletteIcon as Palette } from "@/components/icons/palette";
import { ScrollTextIcon as ScrollText } from "@/components/icons/scroll-text";
import { XIcon as X } from "@/components/icons/x";
import { useLocale, useTranslations } from "next-intl";

import {
  groupIdForSkill,
  listSkillSuggestions,
  skillSuggestionText,
} from "@/lib/studio/prompt-skill-suggestions";
import type {
  PromptSkillGroupId,
  PromptSkillId,
} from "@/lib/studio/prompt-skills";
import { cn } from "@/lib/utils";

const GROUP_ICON: Record<
  PromptSkillGroupId,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  sell: Megaphone,
  teach: BookOpen,
  engage: Heart,
  editorial: Palette,
};

const GROUPS: PromptSkillGroupId[] = [
  "sell",
  "teach",
  "engage",
  "editorial",
];

export function StudioPromptSuggestions({
  skillId,
  open,
  onClose,
  onPick,
}: {
  skillId: PromptSkillId | null;
  open: boolean;
  onClose: () => void;
  onPick: (topic: string, skillId: PromptSkillId) => void;
}) {
  const t = useTranslations("studio.prompt");
  const locale = useLocale();
  const [groupFilter, setGroupFilter] = useState<PromptSkillGroupId>(
    () => groupIdForSkill(skillId) ?? "sell",
  );

  useEffect(() => {
    const next = groupIdForSkill(skillId);
    if (next) setGroupFilter(next);
  }, [skillId]);

  if (!open) return null;

  const shown = listSkillSuggestions({ groupId: groupFilter });

  return (
    <div
      role="dialog"
      aria-label={t("suggestionsTitle")}
      className={cn(
        "mt-2 overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-sm",
        "border-0 dark:border dark:border-border/50",
      )}
    >
      <div className="flex items-center justify-between gap-3 px-3.5 pt-3 pb-2">
        <div className="flex items-center gap-1">
          {GROUPS.map((groupId) => {
            const Icon = GROUP_ICON[groupId];
            const selected = groupFilter === groupId;
            return (
              <button
                key={groupId}
                type="button"
                title={t(`skillGroups.${groupId}`)}
                aria-pressed={selected}
                onClick={() => setGroupFilter(groupId)}
                className={cn(
                  "inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors",
                  "hover:bg-muted/50 hover:text-foreground",
                  selected && "bg-muted/60 text-foreground",
                )}
              >
                <Icon className="size-5 stroke-[1.5]" />
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-label={t("suggestionsClose")}
          onClick={onClose}
          className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/50 hover:text-foreground"
        >
          <X className="size-4 stroke-[1.5]" />
        </button>
      </div>

      <ul className="flex flex-col gap-0.5 px-2 pb-2.5">
        {shown.map((item) => {
          const topic = skillSuggestionText(item, locale);
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onPick(topic, item.skillId)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2.5 py-2.5 text-left transition-colors",
                  "hover:bg-muted/50",
                )}
              >
                <span className="min-w-0 flex-1 text-[13px] leading-snug text-foreground/90">
                  {topic}
                </span>
                <span className="inline-flex h-7 max-w-[42%] shrink-0 items-center gap-1.5 rounded-md bg-muted/50 px-2 text-[12px] font-normal text-foreground">
                  <ScrollText className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">
                    {t(`skillItems.${item.skillId}.label`)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
