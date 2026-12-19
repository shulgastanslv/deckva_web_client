"use client";

import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import type { ChatCommand } from "@/lib/studio/chat-commands";

export function ActiveCommandChip({
  command,
  busy,
  clearLabel,
  onClear,
}: {
  command: ChatCommand;
  busy: boolean;
  clearLabel: string;
  onClear: () => void;
}) {
  return (
    <div className="flex w-full items-center gap-1 px-0.5">
      <span className="inline-flex min-w-0 max-w-[min(100%,18rem)] items-center gap-1.5 rounded-md bg-muted/50 px-2.5 py-1.5 text-[12px] font-normal text-foreground">
        <BookOpen className="size-3.5 shrink-0 stroke-[1.5] text-muted-foreground" />
        <span className="truncate">{command.title}</span>
      </span>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="size-7 shrink-0 rounded-full text-muted-foreground"
        aria-label={clearLabel}
        disabled={busy}
        onClick={onClear}
      >
        <X className="size-3.5 stroke-[1.5]" />
      </Button>
    </div>
  );
}
