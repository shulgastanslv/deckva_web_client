"use client";

import { cn } from "@/lib/utils";
import { FORMAT_ICONS } from "@/lib/prompt/format-icons";
import { controlH } from "@/components/ui/control";
import type { ChatCommand } from "@/lib/studio/chat-commands";

export function GenerationEmptyCommands({
  commands,
  activeCommandId,
  onPick,
}: {
  commands: ChatCommand[];
  activeCommandId?: string | null;
  onPick: (command: ChatCommand) => void;
}) {
  return (
    <div className="flex w-full min-w-0 flex-wrap items-center justify-center gap-2">
      {commands.map((command) => {
        const Icon = FORMAT_ICONS[command.kind];
        const active = activeCommandId != null && command.id === activeCommandId;
        return (
          <button
            key={command.id}
            type="button"
            aria-pressed={active}
            onClick={() => onPick(command)}
            className={cn(
              controlH,
              "inline-flex items-center gap-2 rounded-md px-3 text-[13px] font-normal shadow-none transition-colors",
              active
                ? "bg-muted/60 text-foreground"
                : "bg-muted/40 text-foreground hover:bg-muted/60",
            )}
          >
            <Icon className="size-5 shrink-0 stroke-[1.5] text-muted-foreground" />
            <span className="truncate">{command.title}</span>
          </button>
        );
      })}
    </div>
  );
}
