"use client";

import { MinusIcon as Minus } from "@/components/icons/minus";
import { PlusIcon as Plus } from "@/components/icons/plus";
import { PillSlider } from "@/components/ui/pill-slider";
import { controlSize } from "@/components/ui/control";
import { cn } from "@/lib/utils";

export const SLIDE_COUNT_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

const MIN_SLIDES = SLIDE_COUNT_OPTIONS[0];
const MAX_SLIDES = SLIDE_COUNT_OPTIONS[SLIDE_COUNT_OPTIONS.length - 1];

type Props = {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  ariaLabel?: string;
};

/** Slide count on the shared pill slider. Stays between 1 and 10. */
export function SlideCountPicker({ value, onChange, disabled, ariaLabel }: Props) {
  const clamp = (next: number) =>
    Math.min(MAX_SLIDES, Math.max(MIN_SLIDES, Math.round(next)));

  const bump = (delta: number) => {
    const next = clamp(value + delta);
    if (next !== value) onChange(next);
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        disabled={disabled || value <= MIN_SLIDES}
        aria-label="Decrease slides"
        onClick={() => bump(-1)}
        className={cn(
          controlSize,
          "inline-flex shrink-0 items-center justify-center rounded-md bg-muted/40 text-foreground",
          "hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-40",
        )}
      >
        <Minus className="size-5 stroke-[1.5]" />
      </button>
      <button
        type="button"
        disabled={disabled || value >= MAX_SLIDES}
        aria-label="Increase slides"
        onClick={() => bump(1)}
        className={cn(
          controlSize,
          "inline-flex shrink-0 items-center justify-center rounded-md bg-muted/40 text-foreground",
          "hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-40",
        )}
      >
        <Plus className="size-5 stroke-[1.5]" />
      </button>
      <PillSlider
        className="min-w-0 flex-1"
        label={ariaLabel ?? "Slides"}
        value={value}
        min={MIN_SLIDES}
        max={MAX_SLIDES}
        step={1}
        disabled={disabled}
        onValueChange={(next) => {
          const rounded = clamp(next);
          if (rounded !== value) onChange(rounded);
        }}
      />
    </div>
  );
}
