"use client";

import { PromptStyleChips } from "@/components/studio/prompt-style-chips";
import type { ChatCommand } from "@/lib/studio/chat-commands";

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
    <PromptStyleChips
      variant="chat"
      commands={commands}
      activeCommandId={activeCommandId}
      activeStyleName={activeStyleName}
      onPick={onPick}
      onOpenStyles={onOpenStyles}
      labels={labels}
    />
  );
}
