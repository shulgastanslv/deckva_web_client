"use client";

import type { PersonalStyleDto } from "@/actions/personal-styles";
import { SparklesIcon as Sparkles } from "@/components/icons/sparkles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { controlH } from "@/components/ui/control";
import { cn } from "@/lib/utils";

const SKILL_NONE = "__none__";
const SLIDE_OPTIONS = [4, 5, 6, 7, 8, 9, 10, 12];

export function GenerationDataPanel({
  skills,
  skillId,
  slidesCount,
  brandHandle,
  canConfirm,
  onSkillChange,
  onSlidesChange,
  onBrandChange,
  onConfirm,
  onDismiss,
  onSaveAsSkill,
  labels,
}: {
  skills: PersonalStyleDto[];
  skillId: string | null;
  slidesCount: number;
  brandHandle: string | null;
  canConfirm: boolean;
  onSkillChange: (skillId: string | null) => void;
  onSlidesChange: (count: number) => void;
  onBrandChange: (handle: string | null) => void;
  onConfirm: () => void;
  onDismiss: () => void;
  onSaveAsSkill?: () => void;
  labels: {
    title: string;
    skill: string;
    skillNone: string;
    slides: string;
    brand: string;
    brandNone: string;
    brandPlaceholder: string;
    confirm: string;
    dismiss: string;
    saveAsSkill: string;
  };
}) {
  const carouselSkills = skills.filter((item) => item.kind === "CAROUSEL");
  const slideChoices = SLIDE_OPTIONS.includes(slidesCount)
    ? SLIDE_OPTIONS
    : [...SLIDE_OPTIONS, slidesCount].sort((a, b) => a - b);
  const noBrand = !brandHandle?.trim();

  return (
    <div className="rounded-md bg-muted/40 p-3.5 dark:bg-muted/30">
      <p className="text-[16px] font-normal text-foreground">{labels.title}</p>
      <div className="mt-3 flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] text-muted-foreground">{labels.skill}</span>
          <Select
            value={skillId ?? SKILL_NONE}
            onValueChange={(value) =>
              onSkillChange(value === SKILL_NONE ? null : value)
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1.5">
              <SelectItem value={SKILL_NONE}>
                {labels.skillNone}
              </SelectItem>
              {carouselSkills.map((skill) => (
                <SelectItem key={skill.id} value={skill.id}>
                  {skill.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] text-muted-foreground">{labels.slides}</span>
          <Select
            value={String(slidesCount)}
            onValueChange={(value) => onSlidesChange(Number(value))}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1.5">
              {slideChoices.map((count) => (
                <SelectItem key={count} value={String(count)}>
                  {count}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] text-muted-foreground">{labels.brand}</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              className={cn(
                controlH,
                "shrink-0 rounded-md px-3.5 text-[13px] font-normal transition-colors",
                noBrand
                  ? "bg-muted/60 text-foreground"
                  : "bg-background/70 text-muted-foreground hover:bg-muted/50",
              )}
              onClick={() => onBrandChange(null)}
            >
              {labels.brandNone}
            </button>
            <Input
              value={brandHandle ?? ""}
              placeholder={labels.brandPlaceholder}
              onChange={(e) => onBrandChange(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            className="min-w-0 flex-1 gap-1.5"
            disabled={!canConfirm}
            onClick={onConfirm}
          >
            <Sparkles className="size-4 stroke-[1.5]" />
            {labels.confirm}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="min-w-0 flex-1"
            onClick={onDismiss}
          >
            {labels.dismiss}
          </Button>
        </div>
        {onSaveAsSkill ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="w-full rounded-md"
            onClick={onSaveAsSkill}
          >
            {labels.saveAsSkill}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
