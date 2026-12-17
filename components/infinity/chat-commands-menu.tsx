"use client";

import { ChatStylesBrowser } from "@/components/infinity/chat-styles-browser";
import type { ChatCommand } from "@/lib/studio/chat-commands";
import { cn } from "@/lib/utils";

export function ChatCommandsMenu({
  open,
  query,
  explore,
  favorites,
  personal,
  activeCommandId,
  activeStyleName,
  onSelect,
  onCreate,
  onFavorite,
  className,
}: {
  open: boolean;
  query: string;
  explore: ChatCommand[];
  favorites: ChatCommand[];
  personal: ChatCommand[];
  activeCommandId?: string | null;
  activeStyleName?: string | null;
  onSelect: (command: ChatCommand) => void;
  onCreate?: () => void;
  onFavorite?: (personalId: string) => void;
  className?: string;
}) {
  if (!open) return null;

  return (
    <div
      className={cn(
        "absolute bottom-[calc(100%+0.5rem)] left-0 z-40 w-[min(100%,24rem)] overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-sm border-0 dark:border dark:border-border/50",
        className,
      )}
      role="listbox"
    >
      <ChatStylesBrowser
        explore={explore}
        favorites={favorites}
        personal={personal}
        query={query}
        showSearch={false}
        activeCommandId={activeCommandId}
        activeStyleName={activeStyleName}
        onSelect={onSelect}
        onCreate={onCreate}
        onFavorite={onFavorite}
      />
    </div>
  );
}
