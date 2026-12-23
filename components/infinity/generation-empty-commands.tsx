"use client";

import { PromptStyleChips } from "@/components/studio/prompt-style-chips";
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
    <PromptStyleChips
      commands={commands}
      activeCommandId={activeCommandId}
      onPick={onPick}
    />
  );
}
