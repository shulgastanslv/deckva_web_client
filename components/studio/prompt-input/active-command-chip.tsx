"use client";

import { XIcon as X } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import { FORMAT_ICONS } from "@/lib/prompt/format-icons";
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
  const Icon = FORMAT_ICONS[command.kind];
  const label = `${clearLabel}: ${command.title}`;
  return (
    <Button
      type="button"
      variant="secondary"
      className="min-w-0 max-w-full self-start px-2.5 font-normal text-foreground"
      aria-label={label}
      title={label}
      disabled={busy}
      onClick={onClear}
    >
      <Icon className="size-5 stroke-[1.5] text-muted-foreground" />
      <span className="truncate">{command.title}</span>
      <X className="size-3.5 stroke-[1.5] text-muted-foreground" />
    </Button>
  );
}
