"use client";

import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import {
  styleIcon,
  styleIconTone,
} from "@/components/studio/studio-prompt-styles-panel";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import { cn } from "@/lib/utils";

export function PromptStyleChips({
  commands,
  activeCommandId,
  activeStyleName,
  featuredCommandId,
  disabled,
  isPhone = false,
  variant = "chat",
  onPick,
  onOpenStyles,
  labels,
}: {
  commands: ChatCommand[];
  activeCommandId?: string | null;
  activeStyleName?: string | null;
  featuredCommandId?: string | null;
  disabled?: boolean;
  isPhone?: boolean;
  variant?: "home" | "chat";
  onPick: (command: ChatCommand) => void;
  onOpenStyles: () => void;
  labels: {
    tryCommands?: string;
    allStyles: string;
  };
}) {
  if (variant === "home") {
    const visible = commands.slice(0, 8);
    const rows = isPhone
      ? [visible.slice(0, 4), visible.slice(4, 7)]
      : [visible.slice(0, 6), visible.slice(6, 8)];

    return (
      <div className="flex w-full min-w-0 flex-col items-center gap-1.5 px-0.5 sm:gap-2 sm:px-0">
        {rows.map((row, rowIndex) =>
          row.length === 0 ? null : (
            <div
              key={rowIndex === 0 ? "styles-row-top" : "styles-row-bottom"}
              className="flex w-full min-w-0 flex-nowrap items-center justify-center gap-1.5 sm:gap-2"
            >
              {row.map((command) => {
                const styleKey = command.styleName ?? command.title;
                const Icon = styleIcon(styleKey);
                const active =
                  (activeCommandId != null && command.id === activeCommandId) ||
                  (activeStyleName != null &&
                    command.styleName === activeStyleName &&
                    !activeCommandId);
                const featured = featuredCommandId === command.id;
                return (
                  <button
                    key={command.id}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() => onPick(command)}
                    className={cn(
                      "relative inline-flex min-w-0 rounded-full text-[12px] font-normal text-foreground shadow-none transition-colors disabled:opacity-50 sm:shrink-0 sm:text-[13px]",
                      isPhone
                        ? "w-[calc((100%-1.125rem)/4)] shrink"
                        : "shrink-0",
                      featured
                        ? "p-px"
                        : cn(
                            "border border-border/70 bg-background hover:bg-muted/40",
                            "dark:border-border/50 dark:bg-muted/20 dark:hover:bg-muted/35",
                            active &&
                              "border-border bg-muted/50 dark:bg-muted/45",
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
                        "relative inline-flex w-full min-w-0 items-center justify-center gap-1 rounded-full px-2 py-1.5 sm:w-auto sm:gap-1.5 sm:px-3 sm:py-2",
                        featured ? "bg-background dark:bg-card" : null,
                        featured && active
                          ? "bg-muted/50 dark:bg-muted/45"
                          : null,
                      )}
                    >
                      <Icon className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground sm:size-4" />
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

  return (
    <div className="flex w-full max-w-[26rem] flex-col items-center gap-2">
      {labels.tryCommands ? (
        <p className="text-center text-[12px] font-normal text-muted-foreground">
          {labels.tryCommands}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {commands.map((command) => {
          const styleKey = command.styleName ?? command.title;
          const Icon = styleIcon(styleKey);
          const selected =
            (activeCommandId != null && command.id === activeCommandId) ||
            (activeStyleName != null &&
              command.styleName === activeStyleName &&
              !activeCommandId);
          return (
            <button
              key={command.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onPick(command)}
              className={cn(
                "inline-flex max-w-full items-center gap-1.5 rounded-full border bg-background px-2.5 py-1.5 text-[12px] font-normal leading-none text-foreground shadow-none transition-colors disabled:opacity-50",
                selected
                  ? "border-sky-500/80 bg-sky-500/5 dark:border-sky-400/70 dark:bg-sky-400/10"
                  : "border-border/70 hover:bg-muted/40 dark:border-border/50 dark:bg-muted/20 dark:hover:bg-muted/35",
              )}
            >
              <Icon
                className={cn(
                  "size-3.5 shrink-0 stroke-[1.5]",
                  styleIconTone(styleKey),
                )}
              />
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
