"use client";

import { PromptStyleChips } from "@/components/studio/prompt-style-chips";
import type { ChatCommand } from "@/lib/studio/chat-commands";

export function PromptStylesFooter({
  chipCommands,
  activeCommandId,
  busy,
  voiceBusy,
  pickStyleCommand,
}: {
  chipCommands: ChatCommand[];
  activeCommandId: string | null;
  busy: boolean;
  voiceBusy: boolean;
  pickStyleCommand: (command: ChatCommand) => void;
}) {
  return (
    <div className="mt-4 flex w-full min-w-0 flex-col items-stretch gap-2 sm:mt-5 sm:items-center">
      <PromptStyleChips
        commands={chipCommands}
        activeCommandId={activeCommandId}
        disabled={busy || voiceBusy}
        onPick={pickStyleCommand}
      />
    </div>
  );
}
