"use client";

import { ChatStylesBrowser } from "@/components/infinity/chat-styles-browser";
import { BookOpenIcon as BookOpen } from "@/components/icons/book-open";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import { cn } from "@/lib/utils";

export function GenerationStylePopover({
  open,
  onOpenChange,
  stylesQuery,
  onStylesQueryChange,
  exploreCommands,
  favoriteCommands,
  personalCommands,
  activeCommandId,
  styleName,
  selectedStyleLabel,
  onPickCommand,
  onPickAuto,
  onCreateStyle,
  onFavorite,
  labels,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stylesQuery: string;
  onStylesQueryChange: (value: string) => void;
  exploreCommands: ChatCommand[];
  favoriteCommands: ChatCommand[];
  personalCommands: ChatCommand[];
  activeCommandId?: string | null;
  styleName: string | null;
  selectedStyleLabel: string | null;
  onPickCommand: (command: ChatCommand) => void;
  onPickAuto: () => void;
  onCreateStyle: () => void;
  onFavorite?: (personalId: string) => void;
  labels: {
    styles: string;
  };
}) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={cn(
                "rounded-md",
                (open || styleName || activeCommandId) && "bg-muted/60",
              )}
              aria-label={labels.styles}
              aria-expanded={open}
            >
              <BookOpen className="size-4 stroke-[1.5]" />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={8}>
          {selectedStyleLabel ?? labels.styles}
        </TooltipContent>
      </Tooltip>
      <PopoverContent
        align="start"
        side="top"
        sideOffset={10}
        className="w-[min(100vw-2rem,18rem)] rounded-2xl border-0 p-0 shadow-sm dark:border dark:border-border/50"
      >
        <ChatStylesBrowser
          explore={exploreCommands}
          favorites={favoriteCommands}
          personal={personalCommands}
          query={stylesQuery}
          onQueryChange={onStylesQueryChange}
          activeCommandId={activeCommandId}
          activeStyleName={styleName}
          showAuto
          onSelect={(command) => {
            onPickCommand(command);
            onOpenChange(false);
          }}
          onPickAuto={() => {
            onPickAuto();
            onOpenChange(false);
          }}
          onCreate={() => {
            onCreateStyle();
            onOpenChange(false);
          }}
          onFavorite={onFavorite}
        />
      </PopoverContent>
    </Popover>
  );
}
