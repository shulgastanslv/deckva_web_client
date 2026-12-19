"use client";

import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { cn } from "@/lib/utils";
import { iconForKind } from "@/lib/prompt/prompt-style-icons";
import { StyleGlyph } from "@/components/studio/style-glyph";
import {
  chipHoverClass,
  isCommandActive,
  type PromptStyleChipsProps,
} from "./prompt-style-chips-shared";

export function ChatStyleChips({
  commands,
  activeCommandId,
  activeStyleName,
  disabled,
  onPick,
  onOpenStyles,
  labels,
  hoverId,
  onHoverId,
}: PromptStyleChipsProps) {
  return (
    <div className="flex w-full max-w-[26rem] flex-col items-center gap-2">
      {labels.tryCommands ? (
        <p className="text-center text-[12px] font-normal text-muted-foreground">
          {labels.tryCommands}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {commands.map((command) => {
          const FallbackIcon = iconForKind(command.kind);
          const selected = isCommandActive(
            command,
            activeCommandId,
            activeStyleName,
          );

          const related =
            Boolean(hoverId) &&
            (command.kind ===
              commands.find((row) => row.id === hoverId)?.kind ||
              command.styleName ===
                commands.find((row) => row.id === hoverId)?.styleName);

          return (
            <button
              key={command.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onPick(command)}
              onMouseEnter={() => onHoverId?.(command.id)}
              onMouseLeave={() => onHoverId?.(null)}
              onFocus={() => onHoverId?.(command.id)}
              onBlur={() => onHoverId?.(null)}
              className={cn(
                "inline-flex max-w-full items-center gap-1.5 rounded-full border bg-background px-4 py-2 text-[12px] font-normal leading-none text-foreground shadow-none transition-opacity disabled:opacity-50",
                chipHoverClass(command.id, hoverId, related),
                selected
                  ? "border-sky-500/80 bg-sky-500/5 dark:border-sky-400/70 dark:bg-sky-400/10"
                  : "border-border/70 hover:bg-muted/40 dark:border-border/50 dark:bg-muted/20 dark:hover:bg-muted/35",
              )}
            >
              {command.styleName ? (
                <StyleGlyph
                  name={command.styleName}
                  colored={false}
                  className="size-3.5 shrink-0 stroke-[1.5]"
                />
              ) : (
                <FallbackIcon className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
              )}
              <span className="truncate">{command.title}</span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onOpenStyles}
        className="mt-0.5 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-2.5 py-1.5 text-[12px] font-normal leading-none text-foreground shadow-none transition-colors hover:bg-muted/40 disabled:opacity-50 dark:border-border/50 dark:bg-muted/20 dark:hover:bg-muted/35"
      >
        <BookOpen className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
        {labels.allStyles}
      </button>
    </div>
  );
}