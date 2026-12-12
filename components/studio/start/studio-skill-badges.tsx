"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type SVGProps,
} from "react";
import { BadgePercentIcon as BadgePercent } from "@/components/icons/badge-percent";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { GitCompareIcon as GitCompare } from "@/components/icons/git-compare";
import { LayersIcon as Layers } from "@/components/icons/layers";
import { LightbulbIcon as Lightbulb } from "@/components/icons/lightbulb";
import { ListChecksIcon as ListChecks } from "@/components/icons/list-checks";
import { MegaphoneIcon as Megaphone } from "@/components/icons/megaphone";
import { PaletteIcon as Palette } from "@/components/icons/palette";
import { RocketIcon as Rocket } from "@/components/icons/rocket";
import { ScaleIcon as Scale } from "@/components/icons/scale";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { useTranslations } from "next-intl";

import {
  listPromptSkills,
  pickRandomPromptSkills,
  withActivePromptSkill,
  type PromptSkill,
  type PromptSkillId,
} from "@/lib/studio/prompt-skills";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const SKILL_ICON: Record<
  PromptSkillId,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  launch: Rocket,
  howto: BookOpen,
  offer: Megaphone,
  tips: Lightbulb,
  story: Sparkles,
  comparison: GitCompare,
  checklist: ListChecks,
  myths: Scale,
  framework: Layers,
  pricing: BadgePercent,
  aesthetic: Palette,
};

const BADGE_COUNT_MIN = 6;
const BADGE_COUNT_MAX = 7;

/** Stable SSR/first paint — randomize only after mount. */
function initialBadges(): PromptSkill[] {
  return listPromptSkills().slice(0, BADGE_COUNT_MAX);
}

function randomBadgeCount(): number {
  return BADGE_COUNT_MIN + Math.floor(Math.random() * (BADGE_COUNT_MAX - BADGE_COUNT_MIN + 1));
}

export function StudioSkillBadges({
  skillId,
  disabled,
  onPickSkill,
}: {
  skillId: PromptSkillId | null;
  disabled?: boolean;
  onPickSkill: (id: PromptSkillId | null) => void;
}) {
  const t = useTranslations("studio.prompt");
  const [seed, setSeed] = useState(initialBadges);
  const [badgeCount, setBadgeCount] = useState(BADGE_COUNT_MAX);

  useEffect(() => {
    const count = randomBadgeCount();
    setBadgeCount(count);
    setSeed(pickRandomPromptSkills(count));
  }, []);

  const badges = useMemo(
    () => withActivePromptSkill(seed, skillId, badgeCount),
    [seed, skillId, badgeCount],
  );

  const pick = (next: PromptSkillId | null) => {
    onPickSkill(next);
    trackEvent("prompt_skill_selected", {
      skillId: next,
      source: "home_badge",
    });
  };

  return (
    <div
      data-tour="skill-badges"
      className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-6"
    >
      {badges.map((skill) => {
        const Icon = SKILL_ICON[skill.id];
        const active = skillId === skill.id;
        return (
          <button
            key={skill.id}
            type="button"
            disabled={disabled}
            title={t(`skillItems.${skill.id}.hint`)}
            onClick={() => pick(active ? null : skill.id)}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-[13px] font-normal transition-colors disabled:opacity-60",
              "border-border/70 bg-muted/35 text-foreground",
              "hover:border-border hover:bg-muted/50",
              "dark:border-white/12 dark:bg-white/[0.06] dark:hover:border-white/20 dark:hover:bg-white/[0.1]",
              active &&
                "border-foreground/30 bg-muted/55 dark:border-white/28 dark:bg-white/[0.14]",
            )}
          >
            <Icon className="size-4 shrink-0 stroke-[1.5] text-current" />
            <span>{t(`skillItems.${skill.id}.label`)}</span>
          </button>
        );
      })}
    </div>
  );
}
