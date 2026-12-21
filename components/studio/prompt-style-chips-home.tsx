"use client";

import { cn } from "@/lib/utils";
import { iconForKind } from "@/lib/prompt/prompt-style-icons";
import { StyleGlyph } from "@/components/studio/style-glyph";
import {
  chipHoverClass,
  isCommandActive,
  type PromptStyleChipsProps,
} from "./prompt-style-chips-shared";

export function HomeStyleChips({
  commands,
  activeCommandId,
  activeStyleName,
  featuredCommandId,
  disabled,
  isPhone = false,
  onPick,
  hoverId,
  onHoverId,
}: PromptStyleChipsProps) {
  const visible = commands.slice(0, 8);
  const rows = isPhone
    ? [visible.slice(0, 4), visible.slice(4, 7)]
    : [visible.slice(0, 5), visible.slice(5, 8)];

  return (
    <div className="flex w-full min-w-0 flex-col items-stretch gap-2 px-0 sm:items-center sm:gap-2 sm:px-0">
      {rows.map((row, rowIndex) =>
        row.length === 0 ? null : (
          <div
            key={rowIndex === 0 ? "styles-row-top" : "styles-row-bottom"}
            className="flex w-full min-w-0 flex-nowrap items-center justify-start gap-2 sm:justify-center sm:gap-2"
          >
            {row.map((command) => {
              const FallbackIcon = iconForKind(command.kind);
              const active = isCommandActive(
                command,
                activeCommandId,
                activeStyleName,
              );
              const featured = featuredCommandId === command.id;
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
                  aria-pressed={active}
                  onClick={() => onPick(command)}
                  onMouseEnter={() => onHoverId?.(command.id)}
                  onMouseLeave={() => onHoverId?.(null)}
                  onFocus={() => onHoverId?.(command.id)}
                  onBlur={() => onHoverId?.(null)}
                  className={cn(
                    "relative inline-flex min-w-0 rounded-full text-[13px] font-normal text-foreground shadow-none transition-opacity disabled:opacity-50 sm:shrink-0 sm:text-[13px]",
                    chipHoverClass(command.id, hoverId, related),
                    isPhone ? "w-[calc((100%-1.125rem)/4)] shrink" : "shrink-0",
                    featured
                      ? "p-px"
                      : cn(
                          "border border-border/70 bg-background hover:bg-muted/40",
                          "dark:border-border/50 dark:bg-muted/20 dark:hover:bg-muted/35",
                          active && "border-border bg-muted/50 dark:bg-muted/45",
                        ),
                  )}
                >
                  {featured ? (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
                    >
                      <span className="absolute top-1/2 left-1/2 aspect-square w-[180%] -translate-x-1/2 -translate-y-1/2 animate-[spin_3.2s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_58%,rgba(148,163,184,0.22)_72%,rgba(71,85,105,0.85)_86%,transparent_100%)] dark:bg-[conic-gradient(from_0deg,transparent_0_58%,rgba(255,255,255,0.08)_72%,rgba(255,255,255,0.22)_86%,transparent_100%)] motion-reduce:animate-none motion-reduce:bg-slate-500/50 dark:motion-reduce:bg-white/20" />
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "relative inline-flex w-full min-w-0 items-center justify-center gap-1.5 rounded-full px-2.5 py-2 sm:w-auto sm:gap-1.5 sm:px-3 sm:py-2",
                      featured && "bg-background dark:bg-card",
                      featured &&
                        active &&
                        "bg-muted/50 dark:bg-muted/45",
                    )}
                  >
                    {command.styleName ? (
                      <StyleGlyph
                        name={command.styleName}
                        colored={featured}
                        className="size-3.5 shrink-0 stroke-[1.5] sm:size-4"
                      />
                    ) : (
                      <FallbackIcon className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground sm:size-4" />
                    )}
                    <span className="min-w-0 truncate">{command.title}</span>
                  </span>
                </button>
              );
            })}
          </div>
        ),
      )}
    </div>
  );
}