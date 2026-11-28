"use client";

import { PillSlider } from "@/components/ui/pill-slider";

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
  return (
    <PillSlider
      label={ariaLabel ?? "Slides"}
      value={value}
      min={MIN_SLIDES}
      max={MAX_SLIDES}
      step={1}
      disabled={disabled}
      onValueChange={(next) => {
        const rounded = Math.min(MAX_SLIDES, Math.max(MIN_SLIDES, Math.round(next)));
        if (rounded !== value) onChange(rounded);
      }}
    />
  );
}
