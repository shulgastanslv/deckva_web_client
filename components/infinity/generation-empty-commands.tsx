"use client";

import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import {
  styleIcon,
  styleIconTone,
} from "@/components/studio/studio-prompt-styles-panel";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import { cn } from "@/lib/utils";

export function GenerationEmptyCommands({
  commands,
  activeCommandId,
  activeStyleName,
  onPick,
  onOpenStyles,
  labels,
}: {
  commands: ChatCommand[];
  activeCommandId?: string | null;
  activeStyleName?: string | null;
  onPick: (command: ChatCommand) => void;
  onOpenStyles: () => void;
  labels: {
    tryCommands: string;
    allStyles: string;
  };
}) {
  return (
    <div className="flex w-full max-w-[26rem] flex-col items-center gap-2.5">
      <p className="text-center text-[13px] font-normal text-muted-foreground">
        {labels.tryCommands}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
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
              aria-pressed={selected}
              onClick={() => onPick(command)}
              className={cn(
                "inline-flex max-w-full items-center gap-2 rounded-full border bg-background px-3.5 py-2 text-[13px] font-normal leading-none text-foreground shadow-none transition-colors",
                selected
                  ? "border-sky-500/80 bg-sky-500/5 dark:border-sky-400/70 dark:bg-sky-400/10"
                  : "border-border/70 hover:bg-muted/40 dark:border-border/50 dark:bg-muted/20 dark:hover:bg-muted/35",
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0 stroke-[1.5]",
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
        onClick={onOpenStyles}
        className="mt-0.5 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background px-3.5 py-2 text-[13px] font-normal leading-none text-foreground shadow-none transition-colors hover:bg-muted/40 dark:border-border/50 dark:bg-muted/20 dark:hover:bg-muted/35"
      >
        <BookOpen className="size-4 shrink-0 stroke-[1.5] text-muted-foreground" />
        {labels.allStyles}
      </button>
    </div>
  );
}
