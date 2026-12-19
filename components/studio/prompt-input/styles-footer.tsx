"use client";

import { ChatStylesBrowser } from "@/components/infinity/chat-styles-browser";
import { PromptStyleChips } from "@/components/studio/prompt-style-chips";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import { writeGenerationPrefs } from "@/lib/studio/generation-prefs";
import {
  localizeChipTheme,
  themesForStyleChip,
} from "@/lib/studio/style-chip-themes";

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
  locale,
  themeId,
  onThemeIdChange,
  pickStyleCommand,
  openSkillCreator,
  onOpenStyles,
  allStylesLabel,
  themeLabel,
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
  locale: string;
  themeId: string | null;
  onThemeIdChange: (value: string) => void;
  pickStyleCommand: (command: ChatCommand) => void;
  openSkillCreator: () => void;
  onOpenStyles: () => void;
  allStylesLabel: string;
  themeLabel: string;
}) {
  return (
    <div className="mt-3 flex w-full min-w-0 flex-col items-center gap-2 sm:mt-5">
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
      {selectedStyleName ? (
        <Select
          value={themeId ?? undefined}
          onValueChange={(value) => {
            onThemeIdChange(value);
            writeGenerationPrefs({ themeId: value, styleName: selectedStyleName });
          }}
        >
          <SelectTrigger
            className="w-[min(100%,18rem)]"
            aria-label={themeLabel}
          >
            <SelectValue
              placeholder={themeLabel}
            />
          </SelectTrigger>
          <SelectContent>
            {themesForStyleChip(selectedStyleName).map((theme) => (
              <SelectItem key={theme.id} value={theme.id}>
                {localizeChipTheme(theme, locale)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
    </div>
  );
}
