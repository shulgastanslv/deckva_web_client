"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PillSlider } from "@/components/ui/pill-slider";
import { sidebarSelectTrigger } from "@/components/canvas/sidebar/sidebar-ui";
import { BLEND_MODES } from "@/lib/canvas/object-appearance";
import { cn } from "@/lib/utils";
import { controlH } from "@/components/ui/control";

const fieldShell = `flex ${controlH} items-center rounded-md bg-muted/40`;

function clampNumber(value: number, min?: number, max?: number): number {
  let next = value;
  if (min != null) next = Math.max(min, next);
  if (max != null) next = Math.min(max, next);
  return next;
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[13px] font-medium text-muted-foreground">{children}</span>
  );
}

export function BlendSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const resolved = BLEND_MODES.some((mode) => mode.id === value) ? value : "source-over";
  return (
    <Select value={resolved} onValueChange={onChange}>
      <SelectTrigger className={cn(sidebarSelectTrigger, "w-full")} aria-label="Blend">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" className="rounded-2xl p-1.5">
        {BLEND_MODES.map((mode) => (
          <SelectItem
            key={mode.id}
            value={mode.id}
            className="rounded-md py-2.5 pl-3.5 pr-10 text-[13px] font-normal focus:bg-muted/50"
          >
            {mode.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  decimals = 0,
  showSlider = true,
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  decimals?: number;
  showSlider?: boolean;
}) {
  const formatCore = (n: number) =>
    decimals > 0 ? n.toFixed(decimals) : String(Math.round(n));

  const [draft, setDraft] = useState(formatCore(value));

  useEffect(() => {
    setDraft(formatCore(value));
  }, [value, decimals]);

  if (showSlider && min != null && max != null) {
    return (
      <PillSlider
        label={label}
        value={clampNumber(value, min, max)}
        onValueChange={(next) => onChange(clampNumber(next, min, max))}
        min={min}
        max={max}
        step={step}
        suffix={unit}
        formatValue={formatCore}
      />
    );
  }

  const commit = () => {
    const parsed = Number(draft.replace(",", "."));
    if (!Number.isFinite(parsed)) {
      setDraft(formatCore(value));
      return;
    }
    const next = clampNumber(parsed, min, max);
    onChange(next);
    setDraft(formatCore(next));
  };

  return (
    <div className="flex items-center justify-between gap-2">
      <FieldLabel>{label}</FieldLabel>
      <div className={`${fieldShell} w-[5.25rem] px-3`}>
        <Input
          type="text"
          inputMode="decimal"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          className="h-full flex-1 border-0 bg-transparent px-0.5 text-right text-[13px] font-normal tabular-nums shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        {unit ? (
          <span className="shrink-0 pl-0.5 text-[13px] text-muted-foreground">{unit}</span>
        ) : null}
      </div>
    </div>
  );
}
