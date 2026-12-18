"use client";

import { CornerDownRightIcon as CornerDownRight } from "@/components/icons/corner-down-right";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import type { SelectedObjectActionId } from "@/lib/studio/selected-object-actions";

export function GenerationSelectionBar({
  label,
  preview,
  actions,
  disabled,
  onClear,
  onAction,
  labels,
}: {
  label: string;
  preview: string | null;
  actions: { id: SelectedObjectActionId; label: string }[];
  disabled?: boolean;
  onClear: () => void;
  onAction: (id: SelectedObjectActionId) => void;
  labels: {
    selected: string;
    clearSelection: string;
  };
}) {
  return (
    <div className="mb-2 space-y-1.5">
      <div className="flex items-center gap-1 px-0.5">
        <span className="inline-flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-background/80 px-2.5 py-1.5 text-[12px] font-normal text-foreground">
          <span className="shrink-0 text-muted-foreground">{labels.selected}</span>
          <span className="truncate">{label}</span>
          {preview ? (
            <span className="truncate text-muted-foreground">“{preview}”</span>
          ) : null}
        </span>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-7 rounded-md text-muted-foreground"
          aria-label={labels.clearSelection}
          onClick={onClear}
        >
          <X className="size-3.5 stroke-[1.5]" />
        </Button>
      </div>
      {actions.length > 0 ? (
        <div className="flex flex-col items-start gap-1 px-0.5">
          {actions.map((action) => (
            <button
              key={action.id}
              type="button"
              disabled={disabled}
              className="inline-flex max-w-full items-center gap-2 rounded-md bg-muted/50 px-3 py-1.5 text-left text-[13px] font-normal text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50 dark:bg-muted/35"
              onClick={() => onAction(action.id)}
            >
              <CornerDownRight className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
              <span className="truncate">{action.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
