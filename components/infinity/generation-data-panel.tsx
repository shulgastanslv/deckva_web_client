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
    <div className="rounded-md p-4 dark:bg-muted/40 bg-muted/40">
      <p className="text-[13px] font-normal text-muted-foreground">
        {labels.title}
      </p>

      <div className="mt-2.5 flex flex-col gap-2.5">
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-normal text-muted-foreground">
            {labels.skill}
          </span>
          <Select
            value={skillId ?? SKILL_NONE}
            onValueChange={(value) =>
              onSkillChange(value === SKILL_NONE ? null : value)
            }
          >
            <SelectTrigger className="w-full bg-muted/30 hover:bg-muted/45">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1.5">
              <SelectItem value={SKILL_NONE}>{labels.skillNone}</SelectItem>
              {carouselSkills.map((skill) => (
                <SelectItem key={skill.id} value={skill.id}>
                  {skill.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>

        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-normal text-muted-foreground">
            {labels.slides}
          </span>
          <div className="flex flex-wrap gap-1">
            {slideChoices.map((count) => {
              const selected = count === slidesCount;
              return (
                <button
                  key={count}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSlidesChange(count)}
                  className={cn(
                    "inline-flex min-w-8 items-center justify-center rounded-md px-2 py-1.5 text-[12px] font-normal transition-colors",
                    selected
                      ? "bg-muted/60 text-foreground"
                      : "bg-muted/25 text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                  )}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-normal text-muted-foreground">
            {labels.brand}
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              className={cn(
                controlH,
                "shrink-0 rounded-md px-3 text-[13px] font-normal transition-colors",
                noBrand
                  ? "bg-muted/50 text-foreground"
                  : "bg-muted/25 text-muted-foreground hover:bg-muted/40 hover:text-foreground",
              )}
              onClick={() => onBrandChange(null)}
            >
              {labels.brandNone}
            </button>
            <Input
              value={brandHandle ?? ""}
              placeholder={labels.brandPlaceholder}
              className="bg-muted/30"
              onChange={(e) => onBrandChange(e.target.value || null)}
            />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          size="xs"
          className="w-auto gap-1.5 font-normal"
          disabled={!canConfirm}
          onClick={onConfirm}
        >
          <Sparkles className="size-3.5 stroke-[1.5]" />
          {labels.confirm}
        </Button>
        {onSaveAsSkill ? (
          <Button
            type="button"
            size="xs"
            variant="secondary"
            className="w-auto font-normal"
            onClick={onSaveAsSkill}
          >
            {labels.saveAsSkill}
          </Button>
        ) : null}
        <Button
          type="button"
          size="xs"
          variant="ghost"
          className="w-auto font-normal text-muted-foreground"
          onClick={onDismiss}
        >
          {labels.dismiss}
        </Button>
      </div>
    </div>
  );
}
