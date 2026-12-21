"use client";

import { ChatStylesBrowser } from "@/components/infinity/chat-styles-browser";
import { PromptStyleChips } from "@/components/studio/prompt-style-chips";
import type { ChatCommand } from "@/lib/studio/chat-commands";

export function PromptStylesFooter({
  stylesOpen,
  stylesQuery,
  onStylesQueryChange,
  builtinCommands,
  styleCommands,
  personalCommands,
  activeCommandId,
  selectedStyleName,
  chipCommands,
  featuredChipId,
  busy,
  voiceBusy,
  chipHoverId,
  onChipHoverId,
  isPhone,
  pickStyleCommand,
  openSkillCreator,
  onOpenStyles,
  allStylesLabel,
}: {
  stylesOpen: boolean;
  stylesQuery: string;
  onStylesQueryChange: (query: string) => void;
  builtinCommands: ChatCommand[];
  styleCommands: ChatCommand[];
  personalCommands: ChatCommand[];
  activeCommandId: string | null;
  selectedStyleName: string | null;
  chipCommands: ChatCommand[];
  featuredChipId: string | null;
  busy: boolean;
  voiceBusy: boolean;
  chipHoverId: string | null;
  onChipHoverId: (id: string | null) => void;
  isPhone: boolean;
  pickStyleCommand: (command: ChatCommand) => void;
  openSkillCreator: () => void;
  onOpenStyles: () => void;
  allStylesLabel: string;
}) {
  return (
    <div className="mt-4 flex w-full min-w-0 flex-col items-stretch gap-2 sm:mt-5 sm:items-center">
      {stylesOpen ? (
        <div className="w-full max-w-[22rem] overflow-hidden rounded-2xl bg-popover shadow-sm dark:border dark:border-border/50">
          <ChatStylesBrowser
            explore={[...builtinCommands, ...styleCommands]}
            favorites={personalCommands.filter((cmd) => cmd.favorite)}
            personal={personalCommands}
            query={stylesQuery}
            onQueryChange={onStylesQueryChange}
            showSearch
            showStar={false}
            activeCommandId={activeCommandId}
            activeStyleName={selectedStyleName}
            onSelect={pickStyleCommand}
            onCreate={() => {
              void openSkillCreator();
            }}
          />
        </div>
      ) : (
        <PromptStyleChips
          variant="home"
          isPhone={isPhone}
          commands={chipCommands}
          activeCommandId={activeCommandId}
          activeStyleName={selectedStyleName}
          featuredCommandId={featuredChipId}
          disabled={busy || voiceBusy}
          hoverId={chipHoverId}
          onHoverId={onChipHoverId}
          onPick={pickStyleCommand}
          onOpenStyles={onOpenStyles}
          labels={{
            allStyles: allStylesLabel,
          }}
        />
      )}
    </div>
  );
}
