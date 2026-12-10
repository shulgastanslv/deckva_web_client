"use client";

import { ReasoningEffort } from "@/components/ui/reasoning-effort/ReasoningEffort";

export const SLIDE_COUNT_OPTIONS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
] as const;

const MIN_SLIDES = SLIDE_COUNT_OPTIONS[0];
const MAX_SLIDES = SLIDE_COUNT_OPTIONS[SLIDE_COUNT_OPTIONS.length - 1];
const SLIDE_STOPS = SLIDE_COUNT_OPTIONS.map(String);

type Props = {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  ariaLabel?: string;
};

/** Slide count on the stepped effort slider. Stays between 1 and 20. */
export function SlideCountPicker({ value, onChange, disabled, ariaLabel }: Props) {
  const index = Math.min(
    MAX_SLIDES,
    Math.max(MIN_SLIDES, Math.round(value)),
  ) - MIN_SLIDES;

  return (
    <ReasoningEffort
      className="w-full"
      stops={SLIDE_STOPS}
      prefix=""
      showLabel={false}
      disabled={disabled}
      ariaLabel={ariaLabel ?? "Slides count"}
      value={index}
      onChange={(_label, next) => {
        const slides = next + MIN_SLIDES;
        if (slides !== value) onChange(slides);
      }}
    />
  );
}
